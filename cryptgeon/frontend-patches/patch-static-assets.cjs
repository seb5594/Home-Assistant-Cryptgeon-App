const fs = require('node:fs')
const path = require('node:path')

const root = process.argv[2] || process.cwd()
const indexPath = path.join(root, 'packages/frontend/build/index.html')
const html = fs.readFileSync(indexPath, 'utf8')
const pattern = /(["'])\/_app\//g
const matches = html.match(pattern) || []

if (matches.length === 0) {
  throw new Error('No root-relative SvelteKit asset URLs found in the fallback index.html')
}

const patched = html.replace(pattern, '$1./_app/')
if (/(["'])\/_app\//.test(patched)) {
  throw new Error('A root-relative SvelteKit asset URL remains in the fallback index.html')
}

fs.writeFileSync(indexPath, patched, 'utf8')
console.log('Rewrote ' + matches.length + ' SvelteKit asset URLs in the static fallback.')