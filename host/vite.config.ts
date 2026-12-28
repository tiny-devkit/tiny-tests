import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const hostDir = path.dirname(fileURLToPath(import.meta.url))
const generatedRoot = path.resolve(hostDir, 'generated')

const CONTENT_TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
}

/**
 * Serve compiled fixtures as raw static files so Vite does not transform
 * generated `.css` or CommonJS `.js` artifacts.
 */
function serveGeneratedArtifacts(): Plugin {
  return {
    name: 'tiny-host:serve-generated-artifacts',
    configureServer(server) {
      server.middlewares.use('/generated', (req, res) => {
        const pathname = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
        const relative = pathname.replace(/^\/+/, '')
        const target = path.resolve(generatedRoot, relative)
        if (target !== generatedRoot && !target.startsWith(`${generatedRoot}${path.sep}`)) {
          res.statusCode = 403
          res.end('Forbidden')
          return
        }
        fs.readFile(target, (error, data) => {
          if (error) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/plain; charset=utf-8')
            res.end(`Not found: /generated/${relative}`)
            return
          }
          res.setHeader(
            'Content-Type',
            CONTENT_TYPES[path.extname(target).toLowerCase()] ?? 'application/octet-stream',
          )
          res.setHeader('Cache-Control', 'no-store')
          res.end(req.method === 'HEAD' ? undefined : data)
        })
      })
    },
  }
}

export default defineConfig({
  root: hostDir,
  plugins: [serveGeneratedArtifacts()],
  optimizeDeps: {
    include: ['@tiny-devkit/web-sdk > @tiny-devkit/host-web'],
  },
  resolve: {
    dedupe: ['@tiny-devkit/runtime'],
  },
})
