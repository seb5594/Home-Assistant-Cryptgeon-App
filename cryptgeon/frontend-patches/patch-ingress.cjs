const fs = require('node:fs')
const path = require('node:path')
const root = process.argv[2] || process.cwd()
function replaceOnce(relativePath, before, after) {
  const file = path.join(root, relativePath)
  const source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const count = source.split(before).length - 1
  if (count !== 1) throw new Error(relativePath + ': expected one anchor, found ' + count)
  fs.writeFileSync(file, source.replace(before, after), 'utf8')
}
replaceOnce('packages/shared/src/api.ts', 'let server = "";\n', `let server = "";
function appBasePath() {
  if (typeof window === "undefined") return "";
  const path = window.location.pathname;
  const ingress = path.match(/^\\/api\\/hassio_ingress\\/[^/]+(?=\\/|$)/);
  if (ingress) return ingress[0];
  const route = path.match(/\\/(?:note\\/[^/]+|about|imprint)(?:\\/|$)/);
  if (route) return path.slice(0, route.index).replace(/\\/$/, "");
  return path.replace(/\\/+$/, "");
}
`)
replaceOnce('packages/shared/src/api.ts', 'function api(path: string) {\n  return `${server}/api/v3/${path}`;\n}', 'function api(path: string) {\n  return (server || appBasePath()) + "/api/v3/" + path;\n}')
const helper = `import { writable } from 'svelte/store'
export const publicUrl = writable('')
export function getAppBasePath() {
  if (typeof window === 'undefined') return ''
  const path = window.location.pathname
  const ingress = path.match(/^\\/api\\/hassio_ingress\\/[^/]+(?=\\/|$)/)
  if (ingress) return ingress[0]
  const route = path.match(/\\/(?:note\\/[^/]+|about|imprint)(?:\\/|$)/)
  if (route) return path.slice(0, route.index).replace(/\\/$/, '')
  return path.replace(/\\/+$/, '')
}
export function appHref(path: string) {
  const suffix = path.startsWith('/') ? path : '/' + path
  return getAppBasePath() + suffix
}
export async function loadRuntimeConfig() {
  try {
    const response = await fetch(getAppBasePath() + '/config.json', { cache: 'no-store' })
    if (!response.ok) return
    const config = await response.json()
    publicUrl.set(typeof config.publicUrl === 'string' ? config.publicUrl.replace(/\\/+$/, '') : '')
  } catch {
    publicUrl.set('')
  }
}
`
fs.writeFileSync(path.join(root, 'packages/frontend/src/lib/home-assistant.ts'), helper, 'utf8')
replaceOnce('packages/frontend/src/app.html', '\t\t<meta name="viewport" content="width=device-width, initial-scale=1" />\n\n\t\t%sveltekit.head%', `\t\t<meta name="viewport" content="width=device-width, initial-scale=1" />
		<script>
			(function () {
				var path = window.location.pathname;
				var ingress = path.match(/^\\/api\\/hassio_ingress\\/[^/]+(?=\\/|$)/);
				var route = path.match(/\\/(?:note\\/[^/]+|about|imprint)(?:\\/|$)/);
				var base = ingress ? ingress[0] : route ? path.slice(0, route.index) : path.replace(/\\/+$/, '');
					var element = document.createElement('base');
					element.href = base + '/';
					document.head.appendChild(element);
			})();
		</script>

		%sveltekit.head%`)
const hooks = `import type { Reroute } from '@sveltejs/kit/hooks'
const ingressPrefix = /^\\/api\\/hassio_ingress\\/[^/]+(?=\\/|$)/
const appRoute = /\\/(?:note\\/[^/]+|about|imprint)(?:\\/|$)/
export const reroute: Reroute = ({ url }) => {
  const pathname = url.pathname.replace(ingressPrefix, '') || '/'
  const route = pathname.match(appRoute)
  if (route) return pathname.slice(route.index)
  if (pathname === '/' || pathname.startsWith('/_app/')) return pathname
  return '/'
}
`
fs.writeFileSync(path.join(root, 'packages/frontend/src/hooks.ts'), hooks, 'utf8')
replaceOnce('packages/frontend/svelte.config.js', "\tkit: {\n\t\tadapter: adapter({\n\t\t\tfallback: 'index.html',\n\t\t}),\n\t},", "\tkit: {\n\t\tpaths: { relative: 'always' },\n\t\tadapter: adapter({\n\t\t\tfallback: 'index.html',\n\t\t}),\n\t},")
replaceOnce('packages/frontend/src/routes/+layout.svelte', "\timport Footer from '$lib/views/Footer.svelte'", "\timport { loadRuntimeConfig } from '$lib/home-assistant'\n\timport Footer from '$lib/views/Footer.svelte'")
replaceOnce('packages/frontend/src/routes/+layout.svelte', '\tonMount(() => {\n\t\tinitStores()\n\t})', '\tonMount(() => {\n\t\tvoid loadRuntimeConfig()\n\t\tinitStores()\n\t})')
replaceOnce('packages/frontend/src/routes/+layout.svelte', "href={$status?.theme_favicon || '/favicon.png'}", "href={$status?.theme_favicon || 'favicon.png'}")
replaceOnce('packages/frontend/src/lib/ui/NoteResult.svelte', "\timport { status } from '$lib/stores/status'", "\timport { publicUrl, getAppBasePath } from '$lib/home-assistant'\n\timport { status } from '$lib/stores/status'")
replaceOnce('packages/frontend/src/lib/ui/NoteResult.svelte', '\t\tlet url = `${window.location.origin}/note/${result.id}`', "\t\tconst base = $publicUrl || window.location.origin + getAppBasePath()\n\t\tlet url = base.replace(/\\/+$/, '') + '/note/' + result.id")
replaceOnce('packages/frontend/src/lib/views/Header.svelte', "\timport { status } from '$lib/stores/status'", "\timport { appHref } from '$lib/home-assistant'\n\timport { status } from '$lib/stores/status'")
replaceOnce('packages/frontend/src/lib/views/Header.svelte', '<a onclick={reset} href="/">', '<a onclick={reset} href={appHref(\'/\')}>')
replaceOnce('packages/frontend/src/lib/views/Footer.svelte', "\timport ThemeToggle from '$lib/ui/ThemeToggle.svelte'", "\timport { appHref } from '$lib/home-assistant'\n\timport ThemeToggle from '$lib/ui/ThemeToggle.svelte'")
replaceOnce('packages/frontend/src/lib/views/Footer.svelte', '<a href="/">/home</a>', "<a href={appHref('/')}>/home</a>")
replaceOnce('packages/frontend/src/lib/views/Footer.svelte', '<a href="/about">/about</a>', "<a href={appHref('/about')}>/about</a>")
replaceOnce('packages/frontend/src/lib/views/Footer.svelte', '<a href="/imprint">/imprint</a>', "<a href={appHref('/imprint')}>/imprint</a>")
replaceOnce('packages/frontend/src/routes/imprint/+page.svelte', "\timport { goto } from '$app/navigation'", "\timport { goto } from '$app/navigation'\n\timport { appHref } from '$lib/home-assistant'")
replaceOnce('packages/frontend/src/routes/imprint/+page.svelte', "goto('/about')", "goto(appHref('/about'))")
console.log('Patched the pinned upstream source for ingress and public share URLs.')
