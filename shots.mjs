// node shots.mjs <url> <dossier> <390x844|1440x900> [vues…]  : captures réelles dans Chrome (port 9477)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const [url, dir, size, ...only] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
mkdirSync(dir, { recursive: true });
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9477', `--user-data-dir=${dir}/prof`, '--use-angle=metal', '--enable-gpu', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let list; for (let i = 0; i < 40 && !list; i++) { await wait(250); list = await fetch('http://localhost:9477/json/list').then((r) => r.json()).catch(() => 0); }
const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { pend.get(m.id)(m.result || m); } else if (m.method === 'Runtime.exceptionThrown') console.log('ERREUR', m.params.exceptionDetails.exception?.description?.slice(0, 500)); else if (m.method === 'Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) console.log(m.params.type, m.params.args.map((a) => String(a.value).slice(0, 900)).join(' ')); };
const cdp = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x) => (await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
await cdp('Runtime.enable'); await cdp('Page.enable');
const phone = w < 900; await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
const t0 = Date.now(); await cdp('Page.navigate', { url }); for (let i = 0; i < 200 && !(await ev('document.documentElement.dataset.ready==="1"')); i++) await wait(100);
console.log('prêt en', Date.now() - t0, 'ms');
const steps = { ensemble: "__k.go('ensemble',true)", rue: "__k.go('rue',true)", cour: "__k.go('cour',true)", coursive: "__k.go('coursive',true)", passerelle: "__k.go('passerelle',true)", coupe2: '__k.setCut(2)', coupe1: '__k.setCut(1)', coupe0: '__k.setCut(0)', nuit: "__k.setCut(-1);__k.setNight(1);__k.go('ensemble',true)", nuitcour: "__k.go('cour',true)", nuitrue: "__k.go('rue',true)", laverie: "__k.setNight(0);__k.go('laverie',true)", dapur: "__k.setNight(0);__k.go('dapur',true)", maquette: '__k.setNight(0);__k.enter({f:1,s:-1,r:-1,i:3})', bas: '__k.setHalf(true)', salon: "__k.setHalf(false);__k.go('salon',true)", cuisine: "__k.go('cuisine',true)", mezzanine: "__k.go('mezzanine',true)", chambre: "__k.go('chambre',true)", bureau: "__k.go('bureau',true)", eau: "__k.go('eau',true)", linge: "__k.go('linge',true)", nuitsalon: "__k.setNight(1);__k.go('salon',true)" };
const eco = /plan=eco/.test(url), skip = eco ? [.../eco136|eco21/.test(url) ? ['dapur', ...(/eco21/.test(url) ? ['coupe2'] : [])] : ['laverie'], 'passerelle','bas','salon','cuisine','mezzanine','linge','nuitsalon'] : ['laverie','dapur','chambre','bureau'];
for (const [k, x] of Object.entries(steps)) {
  if (skip.includes(k)) continue;
  if (only.length && !only.includes(k)) { if (/setNight|setCut|enter|setHalf/.test(x)) { await ev(x); await wait(900); } continue; }
  await ev(x); await wait(/setCut|setNight|enter|setHalf/.test(x) ? 2600 : 700);
  const bad = await ev(`(()=>{const D=document.querySelector('#dock').getBoundingClientRect(),o=[],vis=[...document.querySelectorAll('#dock button,#dock .facts b,#dock .facts span')].filter(e=>e.offsetParent);for(const e of vis){const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();e.R=b;const p=e.getBoundingClientRect();if(p.right>D.right-4||b.right>D.right-4||b.left<D.left+4||(e.matches('button')&&b.width>p.width))o.push(e.textContent.trim())}for(const a of vis)for(const b of vis)if(a!==b&&Math.abs(a.R.top-b.R.top)<4&&a.R.left<b.R.left&&a.R.right>b.R.left-5)o.push(a.textContent+' / '+b.textContent);const T=document.querySelector('#top').getBoundingClientRect(),L=document.querySelector('#lang').getBoundingClientRect();if(T.right>L.left)o.push('titre / langue');return o})()`); console.log(k, bad?.length === 0 ? 'ok' : bad);
  const s = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); writeFileSync(`${dir}/${k}.jpg`, Buffer.from(s.data, 'base64'));
}
console.log(JSON.stringify(await ev('({tri:__k.info().triangles,calls:__k.info().calls,sw:document.documentElement.scrollWidth,iw:innerWidth,over:[...document.querySelectorAll("button")].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth).map(b=>b.textContent)})')));
await cdp('Browser.close').catch(() => 0); ch.kill(); process.exit(0);
