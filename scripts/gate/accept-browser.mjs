import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  launchAcceptanceBrowser,
  runApiProbeAcceptance,
  runBrowserAcceptance,
  runDevtoolAcceptance,
  runMiniProgramAcceptance,
  runTaroAcceptance,
  runWechatDemoAcceptance,
} from './glass-easel-browser.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const port = Number(process.env.TINY_ACCEPT_PORT ?? 5199)
const baseUrl = `http://127.0.0.1:${port}`
const devtoolUrl = process.env.TINY_DEVTOOL_URL || ''
const startedAt = Date.now()
const activeServers = new Set()

const steps = [
  ['Check fixture platform config', ['node', 'scripts/checks/check-fixture-platform.mjs']],
  ['Check API gallery coverage', ['node', 'scripts/checks/check-gallery-coverage.mjs']],
  ['Compile every test app fixture', ['node', 'scripts/build/compile-apps.mjs', '--all']],
]

let ok = true
for (const [name, command] of steps) {
  if (!runStep(name, command)) {
    ok = false
    break
  }
}

if (ok && process.env.SKIP_BROWSER === '1') {
  console.log('\n⚠ Browser acceptance skipped because SKIP_BROWSER=1')
} else if (ok) {
  ok = await runBrowserStages()
}
finish(ok)

async function runBrowserStages() {
  const host = startServer([
    'pnpm',
    'exec',
    'vite',
    '--config',
    'host/vite.config.ts',
    '--port',
    String(port),
    '--host',
    '127.0.0.1',
    '--strictPort',
    '--clearScreen',
    'false',
  ])

  let browserSession
  const failures = []
  try {
    browserSession = await launchAcceptanceBrowser()
    await waitForServer(baseUrl, host.log, baseUrl, host.child)
    const browser = browserSession.browser
    const stages = [
      ['P0 demo', () => runBrowserAcceptance({ baseUrl, app: 'demo', browser })],
      ['existing example', () => runMiniProgramAcceptance({ baseUrl, app: 'mini', browser })],
      ['Taro 3', () => runTaroAcceptance({ baseUrl, app: 'todo', browser })],
      ['WeChat demo', () => runWechatDemoAcceptance({ baseUrl, app: 'wechat-demo', browser })],
      ['API probe', () => runApiProbeAcceptance({ baseUrl, app: 'api-probe', browser })],
    ]
    if (devtoolUrl) {
      stages.push(['debugger', () => runDevtoolAcceptance({ baseUrl: devtoolUrl, browser })])
    }
    const results = await Promise.allSettled(stages.map(([, run]) => run()))
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        const reason = result.reason instanceof Error ? result.reason.message : String(result.reason)
        failures.push(`${stages[index][0]}: ${reason}`)
      }
    })
  } catch (error) {
    failures.push(error instanceof Error ? error.message : String(error))
  } finally {
    await browserSession?.close()
    await stopServer(host.child)
  }

  if (failures.length > 0) {
    console.error('\n✘ Browser acceptance failed:')
    for (const failure of failures) console.error(`\n  ${failure}`)
    return false
  }
  console.log('\n✅ Every browser stage passed.')
  return true
}

function runStep(name, command) {
  const started = Date.now()
  console.log(`\n▶ ${name}`)
  const result = spawnSync(command[0], command.slice(1), { cwd: rootDir, stdio: 'inherit' })
  if (result.status !== 0) {
    console.error(`\n✘ ${name} failed`)
    return false
  }
  console.log(`  ✓ ${name} (${secondsSince(started)}s)`)
  return true
}

function finish(ok) {
  const total = secondsSince(startedAt)
  if (ok) {
    console.log(`\n✅ tiny-tests browser acceptance gate passed in ${total}s.`)
  } else {
    console.error(`\n✘ tiny-tests browser acceptance gate failed after ${total}s`)
  }
  process.exitCode = ok ? 0 : 1
}

function secondsSince(start) {
  return ((Date.now() - start) / 1000).toFixed(1)
}

function startServer(command, extraEnv = {}) {
  const child = spawn(command[0], command.slice(1), {
    cwd: rootDir,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
    env: { ...process.env, ...extraEnv },
  })
  activeServers.add(child)
  const log = []
  child.stdout.on('data', (chunk) => log.push(chunk.toString()))
  child.stderr.on('data', (chunk) => log.push(chunk.toString()))
  return { child, log }
}

async function waitForServer(url, log, probeUrl = url, child, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (child && child.exitCode !== null) {
      throw new Error(`dev server exited before becoming ready (code ${child.exitCode})\n${log.join('')}`)
    }
    try {
      const response = await fetch(probeUrl, { method: 'GET' })
      if (response.ok) {
        console.log(`\n▶ Browser acceptance against ${url}`)
        return
      }
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error(`dev server did not become ready at ${probeUrl} within ${timeoutMs}ms\n${log.join('')}`)
}

async function stopServer(child) {
  activeServers.delete(child)
  if (child.exitCode !== null) return
  const exited = new Promise((resolve) => child.once('exit', resolve))
  try {
    if (process.platform === 'win32') child.kill('SIGTERM')
    else process.kill(-child.pid, 'SIGTERM')
  } catch {
    child.kill('SIGTERM')
  }
  const timeout = new Promise((resolve) => setTimeout(resolve, 3_000))
  const finished = await Promise.race([exited.then(() => true), timeout.then(() => false)])
  if (!finished) {
    try {
      if (process.platform === 'win32') child.kill('SIGKILL')
      else process.kill(-child.pid, 'SIGKILL')
    } catch {
      child.kill('SIGKILL')
    }
  }
}
