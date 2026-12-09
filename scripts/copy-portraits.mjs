import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(
  root,
  'node_modules',
  '@tensquads',
  'ui',
  'packages',
  'ui',
  'dist',
  'squadmates',
  'portraits',
)
const destDir = join(root, 'public', 'squadmates', 'portraits')

mkdirSync(destDir, { recursive: true })

for (const name of readdirSync(srcDir)) {
  if (!name.endsWith('.webp')) continue
  copyFileSync(join(srcDir, name), join(destDir, name))
}
