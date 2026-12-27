import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_CATALOG, HOST_EXTENSION_APIS } from '@tiny-devkit/api/catalog'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const galleryRoot = path.join(rootDir, 'e2e/api-probe/pages')

const supported = Object.entries(API_CATALOG)
  .filter(([, descriptor]) => descriptor.status !== 'stub')
  .map(([name]) => name)
const required = [...supported, ...HOST_EXTENSION_APIS]

function collectSources(directory) {
  let source = ''
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      source += collectSources(target)
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      source += fs.readFileSync(target, 'utf8')
    }
  }
  return source
}

if (!fs.existsSync(galleryRoot)) {
  console.error(`✗ gallery pages are missing: ${path.relative(rootDir, galleryRoot)}`)
  process.exit(1)
}

const source = collectSources(galleryRoot)
const missing = required.filter((name) => !source.includes(`wx.${name}`))

if (missing.length > 0) {
  console.error(`✗ ${missing.length} supported API(s) have no gallery case:`)
  for (const name of missing) console.error(`  - ${name}`)
  process.exit(1)
}

console.log(
  `✓ all ${required.length} supported APIs have a gallery case in ` +
    `e2e/api-probe (${supported.length} catalog + ${HOST_EXTENSION_APIS.length} extensions)`,
)
