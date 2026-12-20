import fs from 'node:fs'
import path from 'node:path'
import { build } from 'vite'
import { decode } from '../src/engine/decode.js'
import { clockwork } from '../src/presentation/clockwork.js'
import { progress } from '../src/presentation/boarding.js'
const mount = process.argv[2] || 'release'
fs.mkdirSync(mount, { recursive: true })
const root = process.cwd()
const encoder = (data, type) => 'data:' + type + ';base64,' + Buffer.from(data).toString('base64')
const escape = (s) => s.replaceAll('</script', '<\\/script')
const credits = [
  'src/presentation/folio/assets/Gowun-OFL.txt',
  'node_modules/three/LICENSE',
  ...['eb-garamond', 'noto-serif-kr', 'allura', 'unifrakturmaguntia'].map(
    (f) => 'node_modules/@fontsource/' + f + '/LICENSE',
  ),
]
  .map((n) => fs.readFileSync(n, 'utf8'))
  .join('\n')
  .replaceAll('--', '- -')
const comment =
  '<!-- VESTIGE / CC0 materials: ambientCG Paper001 and Poly Haven brown_leather, leather_white, walnut_veneer, rosewood_veneer1, autumn_field, autumn_hilly_field, wood_floor_worn. Met Open Access collection 450509, 436535, 436528.\n' +
  credits +
  ' -->'
const file = 'index.html'
const result = await build({
  configFile: false,
  plugins: [clockwork],
  root,
  base: './',
  publicDir: false,
  logLevel: 'error',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    write: false,
    rolldownOptions: { input: path.resolve(root, file) },
  },
})
const outputs = new Map(result.output.map((f) => [f.fileName, f]))
const item = (key) => outputs.get(key.replace(/^\.\//, ''))
let html = item(file).source
const script = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const code = item(script[1]).code
if (item(script[1]).dynamicImports.length) throw Error('Unexpected dynamic chunk')
html = html.replace(script[0], '')
html = html.replace(/<link[^>]*stylesheet[^>]+href="([^"]+)"[^>]*>/g, (_, href) => {
  let css = item(href).source.replace(/url\((['"]?)([^)'"]+\.woff2?)\1\)/g, (_0, _q, file) => {
    const type = 'font/' + path.extname(file).slice(1)
    return 'url("' + encoder(item('assets/' + path.basename(file)).source, type) + '")'
  })
  return '<style>' + css + '</style>'
})
const assets = []
for (const name of fs.readdirSync('public')) {
  const type = {
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.bin': 'application/octet-stream',
  }[path.extname(name)]
  if (!type || /^(static|sky)-/.test(name)) continue
  if (/^(library|return)-/.test(name) && !code.includes(name.split('-')[1].slice(0, -4))) continue
  if (name.startsWith('cavity-') && !code.includes(name.slice(7, -4))) continue
  assets.push(
    '<script>blobFor("' +
      name +
      '","' +
      type +
      '","' +
      fs.readFileSync('public/' + name).toString('base64') +
      '")</script>',
  )
}
const loader = `<script>window.__vestige=Object.create(null)
 ${decode}
 ${progress}
 let loaded=0
 function blobFor(n,t,data){
 window.__vestige[n]=URL.createObjectURL(new Blob([decode(data)],{type:t}))+'#'+n
 progress(Math.round(12 * ++loaded / ${assets.length}))
 document.currentScript.remove()
 }</script>`
const packed = html.replace(
  '</body>',
  () => comment + loader + assets.join('\n') + '<script type="module">' + escape(code) + '</script></body>',
)
const name = 'Vestige.html'
fs.writeFileSync(path.join(mount, name), packed)
console.log(name, Math.round(packed.length / 1048576) + ' MiB', assets.length, 'local assets')
