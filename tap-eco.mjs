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

const er = await ev('window.__e=[];addEventListener("error",e=>__e.push(e.message));1'), click = async (s, ms = 1500) => { await ev(`document.querySelector('${s}').click()`); await wait(ms); };
await click('[data-plan=eco82]', 2500); console.log('vidéo → max 82', await st(), await ev('location.search'));
let p = await pt(0, 4.9, -3.6); await tap(p); console.log('mur droit, 1er, 3e travée (attendu 218)', await st());
for (const v of ['chambre', 'bureau', 'eau', 'maquette']) { await click(`[data-view=${v}]`); console.log(v, await st()); }
await click('#back'); await click('[data-plan=eco136]', 2500); await click('[data-cut="0"]', 2600); p = await pt(2.4, -0.1, 0); await tap(p); console.log('parking motos (attendu : reste dehors)', await st());
p = await pt(8.4, 1.6, -22.5); await tap(p); console.log('coupe RDC, bloc droit (attendu B114 : travée 8 à droite)', await st());
await click('#back'); await click('[data-plan=video]', 2500); p = await pt(-4.5, 9.4, -5.8); await tap(p); console.log('retour vidéo (attendu 302)', await st()); console.log('erreurs', await ev('JSON.stringify(__e)'));
ch.kill(); process.exit(0);
