import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** Fixture roots scanned in order; ids must stay unique across them. */
export const FIXTURE_ROOTS = ['apps', 'e2e']

const preferredOrder = ['demo', 'mini', 'todo', 'wechat-demo', 'echarts']

/** `<root>/apps` holds one `<id>/generated` tree per compiled fixture. */
export function appsRootFor(outputRoot) {
  return path.join(outputRoot, 'apps')
}

/** `<root>/apps.json` is the registry both the test host and debugger read. */
export function registryPathFor(outputRoot) {
  return path.join(outputRoot, 'apps.json')
}

export function discoverTestApps(baseDir = rootDir) {
  const apps = []
  const seen = new Map()
  for (const root of FIXTURE_ROOTS) {
    const rootDirPath = path.join(baseDir, root)
    if (!fs.existsSync(rootDirPath)) continue
    for (const entry of fs.readdirSync(rootDirPath, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('.')) continue
      const previous = seen.get(entry.name)
      if (previous) {
        throw new Error(
          `fixture id "${entry.name}" exists in both ${previous} and ${root}; ids must be unique`,
        )
      }
      seen.set(entry.name, root)
      const sourceDir = path.join(rootDirPath, entry.name)
      const configPath = resolveAppConfigPath(baseDir, sourceDir)
      if (!fs.existsSync(configPath)) continue

      let config
      try {
        config = JSON.parse(fs.readFileSync(configPath, 'utf8'))
      } catch (error) {
        throw new Error(
          `Failed to parse ${path.relative(baseDir, configPath)}: ` +
            (error instanceof Error ? error.message : String(error)),
        )
      }

      const pages = Array.isArray(config.pages)
        ? config.pages.filter((page) => typeof page === 'string' && page.length > 0)
        : []
      if (pages.length === 0) {
        throw new Error(`${path.relative(baseDir, configPath)} must declare at least one page`)
      }

      const subPackages = Array.isArray(config.subPackages)
        ? config.subPackages
        : Array.isArray(config.subpackages) ? config.subpackages : []
      const subPackagePages = subPackages.reduce(
        (count, subPackage) => count + (Array.isArray(subPackage?.pages) ? subPackage.pages.length : 0),
        0,
      )

      const outputDir = path.join(baseDir, 'host/generated/apps', entry.name, 'generated')
      apps.push({
        id: entry.name,
        label: `${root}/${entry.name}`,
        title: typeof config.window?.navigationBarTitleText === 'string'
          ? config.window.navigationBarTitleText
          : '',
        pages: pages.length + subPackagePages,
        firstPage: pages[0],
        sourceDir,
        outputDir,
        source: relativeTo(baseDir, sourceDir),
        output: relativeTo(baseDir, outputDir),
      })
    }
  }
  return apps.sort(compareApps)
}

export function toRegistryEntry(app) {
  return {
    id: app.id,
    label: app.label,
    title: app.title,
    pages: app.pages,
    firstPage: app.firstPage,
  }
}

export function writeAppsRegistry(outputRoot, apps) {
  const registryPath = registryPathFor(outputRoot)
  fs.mkdirSync(path.dirname(registryPath), { recursive: true })
  const payload = {
    schemaVersion: 1,
    apps: apps.map(toRegistryEntry),
  }
  fs.writeFileSync(registryPath, `${JSON.stringify(payload, null, 2)}\n`)
  return registryPath
}

function resolveAppConfigPath(baseDir, sourceDir) {
  const tinyConfigPath = path.join(sourceDir, 'tiny.config.json')
  if (!fs.existsSync(tinyConfigPath)) return path.join(sourceDir, 'app.json')
  try {
    const config = JSON.parse(fs.readFileSync(tinyConfigPath, 'utf8'))
    const appConfig = config?.compatibility?.files?.appConfig
    if (typeof appConfig === 'string' && appConfig.trim().length > 0) {
      return path.resolve(sourceDir, appConfig.trim())
    }
  } catch (error) {
    throw new Error(
      `Failed to parse ${path.relative(baseDir, tinyConfigPath)}: ` +
        (error instanceof Error ? error.message : String(error)),
    )
  }
  return path.join(sourceDir, 'app.json')
}

function relativeTo(baseDir, target) {
  return path.relative(baseDir, target).split(path.sep).join('/')
}

function compareApps(left, right) {
  const leftIndex = preferredOrder.indexOf(left.id)
  const rightIndex = preferredOrder.indexOf(right.id)
  if (leftIndex !== rightIndex) {
    if (leftIndex === -1) return 1
    if (rightIndex === -1) return -1
    return leftIndex - rightIndex
  }
  return left.id.localeCompare(right.id)
}
