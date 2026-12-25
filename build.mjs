// Tout dans un seul fichier : docs/index.html (script, polices et textures compris)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const out = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'safari16' });
const js = out.outputFiles[0].text.replaceAll('</script', '<\\/script');
const f = (fam, w, file) => `@font-face{font-family:"${fam}";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${file}`).toString('base64')}) format("woff2")}`;
const fonts = [f('Barlow', 500, 'barlow/files/barlow-latin-500-normal.woff2'), f('Barlow', 600, 'barlow/files/barlow-latin-600-normal.woff2'), f('Barlow Condensed', 600, 'barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')].join('\n');
mkdirSync('docs', { recursive: true });
const html = readFileSync('src/index.html', 'utf8').replace('/*FONTS*/', () => fonts).replace('/*APP*/', () => js);
writeFileSync('docs/index.html', html);
console.log('docs/index.html', (html.length / 1024).toFixed(0) + ' Ko');
