// Builds a single self-contained HTML (no server needed) from the project. Gestures need the full project.
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
const [,, root, out] = process.argv;
const result = await build({
  entryPoints: [path.join(root, 'js/interact.js')], bundle: true, format: 'esm', write: false, minify: true, target: 'es2020',
  alias: { 'three': path.join(root, 'vendor/three/three.module.js'), '@mediapipe/tasks-vision': path.join(root, 'vendor/mediapipe/vision_bundle.mjs') },
  plugins: [{ name: 'addons', setup(b) { b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.join(root, 'vendor/three/examples/jsm', a.path.slice('three/addons/'.length)) })); } }],
  logLevel: 'warning',
});
let js = result.outputFiles[0].text;
const before = js.length;
js = js.split('"./assets/diamond-frame.png"').join('window.__ASSETS.frame');
if (js.length === before) throw new Error('frame asset reference not found in bundle');
if (js.includes('</script')) js = js.split('</script').join('<\\/script');
const data = f => 'data:image/png;base64,' + fs.readFileSync(path.join(root, f)).toString('base64');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const must = (a, b) => { if (!html.includes(a)) throw new Error('missing: ' + a); html = html.split(a).join(b); };
must('<link rel="stylesheet" href="./style.css" />', '<style>\n' + css + '\n</style>');
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, '');
must('src="./assets/diamond-frame.png"', 'data-asset="frame"');
must('src="./assets/note-paper.png"', 'data-asset="paper"');
must('<script type="module" src="./js/interact.js"></script>',
  `<script>window.__ASSETS={frame:"${data('assets/diamond-frame.png')}",paper:"${data('assets/note-paper.png')}"};` +
  `document.querySelectorAll('img[data-asset]').forEach(function(i){i.src=window.__ASSETS[i.dataset.asset];});</script>\n` +
  '<script type="module">\n' + js + '\n</script>');
fs.writeFileSync(out, html);
console.log('written', out, (html.length / 1e6).toFixed(2) + ' MB');
