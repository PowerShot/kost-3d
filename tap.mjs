// Appui réel (événements tactiles) sur une porte, puis retour ; et glisser qui ne doit PAS entrer
import { spawn } from 'node:child_process';
const url = process.argv[2], ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9478', '--user-data-dir=' + process.argv[3], '--use-angle=metal', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); let l; for (let i = 0; i < 40 && !l; i++) { await wait(250); l = await fetch('http://localhost:9478/json/list').then((r) => r.json()).catch(() => 0); }
const ws = new WebSocket(l.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let id = 0; const P = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) P.get(m.id)(m.result); };
const cdp = (method, params = {}) => new Promise((r) => { P.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }), ev = async (x) => (await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
await cdp('Page.navigate', { url }); while (!(await ev('document.documentElement.dataset.ready==="1"'))) await wait(100); await wait(500);
const T = (type, pts) => cdp('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) }), st = () => ev('document.body.dataset.mode+" | "+rname.textContent+" | "+rwhere.textContent+" | "+[...document.querySelectorAll("[aria-pressed=true]")].filter(b=>b.offsetParent).map(b=>b.textContent)');
const pt = (x, y, z) => ev(`(()=>{const v=__k.cam.position.clone().set(${x},${y},${z}).project(__k.cam);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()`);
const tap = async (p) => { await T('touchStart', [p]); await wait(60); await T('touchEnd', []); await wait(900); };
await T('touchStart', [[200, 400]]); for (let i = 1; i < 12; i++) { await T('touchMove', [[200 + i * 8, 400]]); await wait(16); } await T('touchEnd', []); await wait(900); console.log('glisser        ', await st());
await ev("__k.go('ensemble',true)"); await wait(400); let p = await pt(-4.5, 9.4, -5.8); console.log('visé 2e étage gauche 2e porte', p); await tap(p); console.log('appui          ', await st());
await ev("document.querySelector('#back').click()"); await wait(900); console.log('sortir         ', await st());
await ev("document.querySelector('[data-cut=\"0\"]').click()"); await wait(2500); p = await pt(7, 0.1, -12.2); await tap(p); console.log('coupe RDC, droite 4e', await st());
for (const v of ['salon', 'eau', 'mezzanine']) { await ev(`document.querySelector('[data-view=${v}]').click()`); await wait(1300); console.log(v, await st()); }
const d0 = await ev('__k.cam.rotation.y'); await T('touchStart', [[200, 400]]); for (let i = 1; i < 12; i++) { await T('touchMove', [[200 + i * 8, 400]]); await wait(16); } await T('touchEnd', []); await wait(500); console.log('tête tournée (rad)', (await ev('__k.cam.rotation.y')) - d0);
const fps = await ev("new Promise(r=>{let n=0,t=performance.now();__k.leave();(function f(){__k.ctl.dispatchEvent({type:'start'});n++;performance.now()-t<3000?requestAnimationFrame(f):r(n/3)})()})"); console.log('images/s en rendu continu (Mac)', fps);
ch.kill(); process.exit(0);
