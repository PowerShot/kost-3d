import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { materials, volumeAO, U } from './kit.js';
import { kost, room, H, W, N } from './build.js';
import { eco, ecoRoom, E, configure, inRoom, use, roomIndex, ROOMS } from './eco.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('#c');
let R;
try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#load').innerHTML = '<p>La 3D (WebGL) est désactivée dans ce navigateur. Ouvre la page dans Safari ou Chrome.</p>'; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.localClippingEnabled = true;

const cam = new THREE.PerspectiveCamera(42, 1, 0.05, 400);
const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = 0.08;

/* ---------- langues : ?lang=id ou ?lang=fr, sinon celle de l'appareil ---------- */
const TX = {
  fr: { title: 'Kost 72 chambres en 3D', h1: 'Kost, 72 chambres', tap: 'Touche une chambre pour y entrer', load: 'Construction du kost…', h1eco: 'Kost max Pekanbaru', titleeco: 'Kost max Pekanbaru en 3D', planvideo: 'Vidéo 72 ch.', planeco82: `Max ${ROOMS.a} ch.`, planeco164: `Max ${2 * ROOMS.a} ch.`, planeco136: `UNRI ${2 * ROOMS.b} ch.`, planeco21: `Départ ${ROOMS.c}`, h1eco21: `Petit kost, ${ROOMS.c} studios`, viewdapur: 'Cuisine', viewlaverie: 'Laverie', viewchambre: 'Chambre', viewbureau: 'Bureau', size: { a: '2,65 × 3,9 m', b: '3 × 3,3 m', c: '3 × 4,5 m' },
    facts: { video: [['20 × 50 m', 'terrain'], ['3 niveaux', '24 ch. chacun'], ['2 jt / mois', 'par chambre'], ['144 jt', 'par mois, plein']], eco82: [['10 × 50 m', 'terrain'], ['67 motos', 'places'], ['≈ 5,7 miliar', 'à construire'], ['≈ 10 %', 'net par an']], eco164: [['20 × 50 m', 'terrain'], ['134 motos', 'places'], ['≈ 11,3 miliar', 'à construire'], ['≈ 10 %', 'net par an']], eco136: [['17 × 47 m', 'terrain'], ['74 motos', 'places'], ['≈ 9,5 miliar', 'à construire'], ['≈ 10,6 %', 'net par an']], eco21: [['14 × 33 m', 'terrain'], ['18 motos', 'places'], ['≈ 1,7 miliar', 'à construire'], ['≈ 8,5 %', 'net par an']] },
    viewensemble: 'Ensemble', viewrue: 'Rue', viewcour: 'Cour', viewcoursive: 'Coursive', viewpasserelle: 'Pont', viewmaquette: 'Maquette', viewsalon: 'Salon', viewcuisine: 'Cuisine', viewmezzanine: 'Lit', vieweau: 'Eau', viewlinge: 'Linge',
    'cut-1': 'Entier', cut2: '2e', cut1: '1er', cut0: 'RDC', half0: 'Entière', half1: 'Bas seul', enter: 'Entrer', back: 'Sortir', night: 'Nuit',
    room: 'Chambre', floors: ['RDC', '1er étage', '2e étage'], side: ['aile gauche', 'aile droite'], mezz: 'mezzanine', canvas: 'Maquette 3D du kost, à faire tourner au doigt ou à la souris', groups: ['Version', 'Points de vue', 'Pièces', 'Couper le bâtiment à un étage', 'Couper la chambre'] },
  id: { title: 'Kost 72 kamar dalam 3D', h1: 'Kost 72 kamar', tap: 'Sentuh kamar untuk masuk', load: 'Membangun kost…', h1eco: 'Kost maksimal Pekanbaru', titleeco: 'Kost maksimal Pekanbaru dalam 3D', planvideo: 'Video 72 kmr', planeco82: `Maks ${ROOMS.a}`, planeco164: `Maks ${2 * ROOMS.a}`, planeco136: `UNRI ${2 * ROOMS.b}`, planeco21: `Awal ${ROOMS.c}`, h1eco21: `Kost kecil, ${ROOMS.c} studio`, viewdapur: 'Dapur', viewlaverie: 'Laundry', viewchambre: 'Kamar', viewbureau: 'Meja', size: { a: '2,65 × 3,9 m', b: '3 × 3,3 m', c: '3 × 4,5 m' },
    facts: { video: [['20 × 50 m', 'luas lahan'], ['3 lantai', '24 per lantai'], ['2 jt / bln', 'per kamar'], ['144 jt', 'per bln, penuh']], eco82: [['10 × 50 m', 'luas lahan'], ['67 motor', 'parkir'], ['≈ 5,7 miliar', 'biaya bangun'], ['≈ 10 %', 'bersih / thn']], eco164: [['20 × 50 m', 'luas lahan'], ['134 motor', 'parkir'], ['≈ 11,3 miliar', 'biaya bangun'], ['≈ 10 %', 'bersih / thn']], eco136: [['17 × 47 m', 'luas lahan'], ['74 motor', 'parkir'], ['≈ 9,5 miliar', 'biaya bangun'], ['≈ 10,6 %', 'bersih / thn']], eco21: [['14 × 33 m', 'luas lahan'], ['18 motor', 'parkir'], ['≈ 1,7 miliar', 'biaya bangun'], ['≈ 8,5 %', 'bersih / thn']] },
    viewensemble: 'Semua', viewrue: 'Jalan', viewcour: 'Lorong', viewcoursive: 'Selasar', viewpasserelle: 'Jembatan', viewmaquette: 'Maket', viewsalon: 'R. tamu', viewcuisine: 'Dapur', viewmezzanine: 'Kasur', vieweau: 'Toilet', viewlinge: 'Jemuran',
    'cut-1': 'Utuh', cut2: 'Lt. 3', cut1: 'Lt. 2', cut0: 'Lt. 1', half0: 'Utuh', half1: 'Bawah saja', enter: 'Masuk', back: 'Keluar', night: 'Malam',
    room: 'Kamar', floors: ['Lantai 1', 'Lantai 2', 'Lantai 3'], side: ['sisi kiri', 'sisi kanan'], mezz: 'mezanin', canvas: 'Maket 3D kost, putar dengan jari atau mouse', groups: ['Versi', 'Sudut pandang', 'Ruangan', 'Potong bangunan per lantai', 'Potong kamar'] },
};
const query = new URLSearchParams(location.search), asked = query.get('lang');
const wanted = { eco28: 'eco82', eco56: 'eco164' }[query.get('plan')] || query.get('plan'); // anciens liens
let plan = ['eco82', 'eco164', 'eco136', 'eco21'].includes(wanted) ? wanted : 'video';
const isEco = () => plan !== 'video', cfg = () => ({ eco136: 'b', eco21: 'c' })[plan] || 'a', solo = () => plan === 'eco82' || plan === 'eco21'; // gabarit de la version éco affichée
const keep = () => { const u = new URL(location.href); u.searchParams.set('plan', plan); u.searchParams.set('lang', lang); try { history.replaceState(null, '', u); } catch {} };
let lang = TX[asked] ? asked : /^(id|ms)/i.test(navigator.language) ? 'id' : 'fr';
function setLang(l) {
  lang = l; const t = TX[l]; document.documentElement.lang = l; document.title = plan === 'eco21' ? t.h1eco21 : isEco() ? t.titleeco : t.title;
  $$('[data-t]').forEach((e) => (e.textContent = t[e.dataset.t]));
  $('[data-view=bureau]').textContent = plan === 'eco21' ? t.viewcuisine : t.viewbureau; // le studio a sa cuisine sous la fenêtre
  $('#kt h1').textContent = plan === 'eco21' ? t.h1eco21 : isEco() ? t.h1eco : t.h1; $('.facts').innerHTML = t.facts[plan].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $$('#dock [role=group]').forEach((g, i) => g.setAttribute('aria-label', t.groups[i]));
  $('#night').setAttribute('aria-label', t.night); canvas.setAttribute('aria-label', t.canvas);
}
setLang(lang);
$$('[data-lang]').forEach((b) => (b.onclick = () => { setLang(b.dataset.lang); keep(); ui(); layout(); }));

/* ---------- ciel ---------- */
const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: { uNight: U.uNight },
  vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform float uNight;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
    void main(){ vec3 q=normalize(d); float y=max(q.y,0.);
      vec3 day=mix(vec3(.56,.72,.84),vec3(.10,.29,.62),pow(y,.6));
      float c=smoothstep(.44,.72,fb(q.xz/(y+.16)*1.1))*smoothstep(.02,.22,y); day=mix(day,vec3(1.),c*.85);
      vec3 ni=mix(vec3(.20,.17,.24),vec3(.018,.032,.085),pow(y,.45)); ni=mix(ni,vec3(.10,.10,.16),c*.5);
      gl_FragColor=vec4(mix(day,ni,uNight),1.);
      #include <colorspace_fragment>
    }`,
}));
sky.material.toneMapped = false;

/* ---------- scènes ---------- */
const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 15), planeR = new THREE.Plane(new THREE.Vector3(0, -1, 0), 6);
const S = new THREE.Scene(), I = new THREE.Scene(); S.add(sky); S.fog = new THREE.Fog(0xcfe0ea, 75, 170); I.background = new THREE.Color('#cfd3d3'); const bgOut = I.background;
const sun = new THREE.DirectionalLight(0xfff0d8, 3.4), hemi = new THREE.HemisphereLight(0xd3dfea, 0x9c917e, 1.25);
sun.position.set(16, 38, 27); sun.target.position.set(0, 0, -18); sun.castShadow = true;
{ const c = sun.shadow.camera; c.left = -36; c.right = 36; c.top = 36; c.bottom = -36; c.near = 1; c.far = 110; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2; }
S.add(sun, sun.target, hemi);
const key = new THREE.DirectionalLight(0xfff3e2, 2.1), fill = new THREE.HemisphereLight(0xffffff, 0xb9a88f, 1.55);
key.position.set(2.6, 8, 6.2); key.castShadow = true; { const c = key.shadow.camera; c.left = c.bottom = -4.6; c.right = c.top = 4.6; c.near = 1; c.far = 18; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.012; key.shadow.bias = -0.0004; key.shadow.radius = 4; }
const p1 = new THREE.PointLight(0xffd9a8, 5, 7, 2), p2 = new THREE.PointLight(0xffe6c4, 2.6, 4.5, 2), p3 = new THREE.PointLight(0xffe6c4, 2, 3, 2);
p1.position.set(0.15, 3.6, 1.1); p2.position.set(0.5, 2.0, -0.9); p3.position.set(-0.95, 2.0, -1.8);
I.add(key, fill, p1, p2, p3);

const envFrom = (top, mid, low) => { const s = new THREE.Scene(), g = new THREE.SphereGeometry(5, 16, 12), p = g.attributes.position, c = [], a = new THREE.Color(top), b = new THREE.Color(mid), l = new THREE.Color(low), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 5; t.copy(b).lerp(y > 0 ? a : l, Math.min(1, Math.abs(y) * 1.6)); c.push(t.r, t.g, t.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); const P = new THREE.PMREMGenerator(R), e = P.fromScene(s, 0.02).texture; P.dispose(); return e; };

const built = {}, glow = []; let bld = []; // une version n'est construite que si on l'ouvre
function buildEco(k) {
  configure(k); const e = eco(), one = [...e.wings, ...e.yards, e.Z].flatMap((b) => b.occ), ao = volumeAO(one, [-13, -1.2, -45], [13, 15.4, 12], 0.25, 1, 5); ao.uE = { value: new THREE.Vector4(E.LOT, E.W, E.IN, E.Z0) }; ao.uRear = { value: E.REAR };
  const mk = materials(ao, 'eco', plane), mg = materials(ao, 'eco', null), g = (b, m) => { const o = b.build(m, new THREE.Group()); S.add(o); return o; };
  const Q = ecoRoom(), mr = materials(volumeAO(Q.occ, [-2, -0.6, -2.5], [2, 3.4, 2.5], 0.05, 1, 5), false, planeR), r = Q.build(mr, new THREE.Group()); I.add(r);
  glow.push(mk, mg); return { wings: e.wings.map((b) => g(b, mk)), yards: e.yards.map((b) => g(b, mg)), Z: g(e.Z, mg), one: g(e.one, mg), room: r };
}
function show() {
  const k = isEco() ? cfg() : 'video'; built[k] ??= isEco() ? buildEco(k) : build(); if (isEco()) configure(k);
  const v = built.video, e = built[k], two = !solo();
  if (v) { v.all.forEach((o) => (o.visible = !isEco())); v.room.visible = !isEco(); }
  for (const q of ['a', 'b', 'c']) { const e = built[q]; if (!e) continue; const on = q === k; e.wings[0].visible = e.yards[0].visible = e.Z.visible = e.room.visible = on; e.wings[1].visible = e.yards[1].visible = on && two; e.one.visible = on && !two; }
  bld = isEco() ? (two ? e.wings : [e.wings[0]]) : [v.bld];
  if (isEco()) { p1.position.set(...inRoom(1.42, 2.6, 1.05)); p2.position.set(...inRoom(1.9, 2.4, 2.65)); p3.position.set(...inRoom(0.72, 2.1, 2.75)); } else { p1.position.set(0.15, 3.6, 1.1); p2.position.set(0.5, 2.0, -0.9); p3.position.set(-0.95, 2.0, -1.8); }
  document.body.dataset.plan = plan; R.shadowMap.needsUpdate = true; light();
}
function setPlan(p) {
  if (p === plan) return; plan = p; 
  swap(() => { cut = -1; plane.constant = planeTo = 15; planeR.constant = planeRTo = 6; half = false; U.uOpen.value = 99; sel = { f: 1, s: -1, r: -1, i: 3 }; show(); setLang(lang); keep(); go('ensemble', true); layout(); });
}
function build() {
  const { B, G } = kost();
  const ao = volumeAO([...B.occ, ...G.occ], [-13, -1.2, -45], [13, 15.4, 12], 0.25, 1, 5);
  const matsK = materials(ao, true, plane), matsG = materials(ao, true, null); glow.push(matsK, matsG);
  const b = B.build(matsK, new THREE.Group()), g = G.build(matsG, new THREE.Group()); S.add(b, g);
  const Q = room(), aoR = volumeAO(Q.occ, [-2.3, -0.6, -3.2], [2.3, 4.4, 3.2], 0.06, 1, 5);
  const rm = Q.build(materials(aoR, false, planeR), new THREE.Group()); I.add(rm);
  return { all: [b, g], bld: b, room: rm };
}
function ambience() {
  S.environment = envFrom('#8fb8e6', '#eef3f5', '#8a8578'); S.environmentIntensity = 0.35;
  I.environment = envFrom('#ffffff', '#f1ece4', '#b7a48c'); I.environmentIntensity = 0.45;
}

/* ---------- vues ---------- */
// fit : la vue s'éloigne quand l'écran est étroit ; look : on tourne la tête sur place
const V = {
  ensemble: { p: [21, 17.5, 37], t: [0.5, 3.4, -9], fit: 1 },
  rue: { p: [-3.5, 5.6, 27], t: [0.2, 5.6, 0], fit: 1 },
  cour: { p: [0.2, 1.6, 0.8], t: [0, 3.1, -14], look: 1, fov: 68 },
  coursive: { p: [3.75, H + 1.62, -1.2], t: [2.5, H + 1.25, -12], look: 1, fov: 68 },
  passerelle: { p: [-0.5, 2 * H + 1.68, -22.4], t: [0.35, 2 * H - 1.4, -31], look: 1, fov: 68 },
  coupe: { p: [11, 34, 25], t: [0, 2, -15.5], fit: 1.12 },
  maquette: { p: [4.6, 6.3, 8.2], t: [0, 1.35, 0], fit: 0.62, room: 1 },
  salon: { p: [1.2, 1.7, 2.45], t: [-0.45, 1.35, -1.2], look: 1, room: 1, fov: 80 },
  cuisine: { p: [-0.1, 1.6, 0.75], t: [1.4, 1.05, -0.75], look: 1, room: 1, fov: 78 },
  mezzanine: { p: [-1.3, 3.78, -0.85], t: [0.9, 2.75, -1.95], look: 1, room: 1, fov: 82 },
  eau: { p: [0.02, 1.6, -1.2], t: [-1.2, 0.95, -2.0], look: 1, room: 1, fov: 84 },
  linge: { p: [-0.14, 1.5, -2.2], t: [1.3, 0.85, -2.36], look: 1, room: 1, fov: 84 },
};
// mêmes boutons, autres places dans la version éco ; dx : décalage quand il n'y a qu'une aile
const views = () => {
  const { LOT: HW, IN, REAR, H, Y0, Z0, W, K, PARK, F } = E, zk = Z0 - K * W, mid = (Z0 + REAR) / 2;
  const small = F === 2;
  return {
    ensemble: small ? { p: [8, 14, 27], t: [0, 1.5, -5], fit: 1, dx: -HW } : { p: [18, 21, 37], t: [0.5, 3, -10], fit: 0.94, f1: 0.74, dx: -HW }, rue: small ? { p: [-1.5, 4, 20], t: [0, 3, 0], fit: 1, dx: -HW } : { p: [-2.5, 5, 27], t: [0, 4.6, 0], fit: 1, f1: 0.72, dx: -HW },
    cour: { p: [-HW, Y0 + 1.6, Z0 - PARK * W - 0.55], t: [-HW, Y0 + 2, -25], look: 1, fov: 68 }, coursive: { p: [-HW, Y0 + (F - 1) * H + 1.65, Z0 - 0.6], t: [-HW, Y0 + (F - 1) * H + 1, -12], look: 1, fov: 68 },
    laverie: small ? { p: [-HW + IN + 0.75, Y0 + 1.65, Z0 - W + 0.3], t: [-HW + IN + 3.1, Y0 + 0.95, Z0 - W + 2.3], look: 1, fov: 78 } : { p: [-HW + IN + 0.4, Y0 + 1.65, Z0 - PARK * W - 0.35], t: [-0.9, Y0 + 0.95, Z0 - PARK * W - 2.6], look: 1, fov: 76 },
    dapur: { p: [-HW - IN - 0.3, Y0 + H + 1.65, zk - 0.4], t: [-HW - IN - 3.3, Y0 + H + 0.8, zk - 1.55], look: 1, fov: 76 }, coupe: small ? { p: [3, 21, 13], t: [0, 0, -6.5], fit: 1, dx: -HW } : { p: [9, 33, mid + 41.5], t: [0, 0, mid + 5.5], fit: 1.1, f1: 0.92, dx: -HW },
    maquette: { p: [3.7, 5.6, 6.6], t: [0, 0.9, 0], fit: 0.62, room: 1 }, chambre: { p: inRoom(2.3, 1.65, 0.35), t: inRoom(1.22, 0.95, 3.15), look: 1, room: 1, fov: 84 },
    bureau: { p: inRoom(2.17, 1.65, 2.15), t: inRoom(0.57, 1.0, 0.35), look: 1, room: 1, fov: 80 }, eau: { p: inRoom(0.92, 1.65, 1.97), t: inRoom(0.52, 0.75, 3.15), look: 1, room: 1, fov: 84 },
  };
};
const VB = {}; for (const c of ['a', 'b', 'c']) { configure(c); VB[c] = views(); } configure(cfg());
const at = (k) => (isEco() ? VB[cfg()][k] : V[k]);
let mode = 'kost', view = 'ensemble', cut = -1, night = 0, half = false, sel = { f: 1, s: -1, r: -1, i: 3 };
let dirty = 3, fly = null, planeTo = 15, planeRTo = 6, nightTo = 0;
const wake = (n = 3) => { dirty = Math.max(dirty, n); };
const v3 = (a) => new THREE.Vector3(...a);

function pose(k) {
  const o = at(k), t = v3(o.t), p = v3(o.p), a = innerWidth / innerHeight; if (o.dx && solo()) { t.x += o.dx; p.x += o.dx; }
  if (o.fit) p.sub(t).multiplyScalar(o.fit === 0.62 ? Math.max(0.86, 0.92 / Math.min(a, 1.1)) * (a < 1 ? 0.78 : 1) : Math.max(1, Math.min(2.5, (k === 'rue' ? 1.08 : 1.02) / a)) * (solo() && o.f1 || o.fit)).add(t);
  if (o.look) t.sub(p).setLength(0.05).add(p);
  const fov = !o.look ? 42 : a < 1 ? (o.room ? 100 : 86) : o.fov;
  return { p, t, fov, look: !!o.look };
}
function setLimits(o, k) {
  const look = o.look; ctl.rotateSpeed = look ? -0.42 : 0.7; ctl.enableZoom = !look; ctl.enablePan = !look;
  ctl.minDistance = look ? 0 : at(k).room ? 3 : 6; ctl.maxDistance = look ? 1 : at(k).room ? 20 : 95;
  ctl.minPolarAngle = look ? 0.35 : 0.05; ctl.maxPolarAngle = look ? 2.7 : 1.53;
}
function go(k, instant) {
  view = k; const o = pose(k), wasLook = ctl.enableZoom === false;
  if (instant || still) { cam.position.copy(o.p); ctl.target.copy(o.t); cam.fov = o.fov; cam.updateProjectionMatrix(); fly = null; ctl.enabled = true; setLimits(o, k); ctl.update(); }
  else {
    const d0 = cam.getWorldDirection(new THREE.Vector3());
    const reach = 12, t0 = wasLook ? cam.position.clone().addScaledVector(d0, reach) : ctl.target.clone();
    const t1 = o.look ? o.p.clone().add(o.t.clone().sub(o.p).setLength(at(k).room ? 2 : reach)) : o.t;
    ctl.enabled = false; fly = { t: 0, d: at(k).room ? 0.9 : 1.25, p0: cam.position.clone(), t0, t1, o, k, f0: cam.fov };
  }
  ui(); wake();
}
const veil = $('#veil');
function swap(fn) { if (still) return fn(); veil.classList.add('on'); setTimeout(() => { fn(); wake(6); setTimeout(() => veil.classList.remove('on'), 60); }, 200); }
function enter(s) { sel = s; swap(() => { mode = 'room'; R.shadowMap.needsUpdate = true; go('maquette', true); layout(); }); }
function leave() { swap(() => { mode = 'kost'; R.shadowMap.needsUpdate = true; go(cut < 0 ? 'ensemble' : 'coupe', true); layout(); }); }
function setCut(f) { cut = f; planeTo = f < 0 ? 15 : isEco() ? E.Y0 + f * E.H + 1.3 : f * H + 1.5; U.uOpen.value = f < 0 ? 99 : isEco() ? E.Y0 + f * E.H - 0.1 : f * H - 0.1; if (f >= 0) go('coupe'); else if (view === 'coupe') go('ensemble'); ui(); wake(); }
function setNight(n) { night = n; nightTo = n; document.documentElement.classList.toggle('night', !!n); ui(); wake(); }

/* ---------- interface ---------- */
const roomNo = (s) => (isEco() ? (!solo() ? (s.s < 0 ? 'A' : 'B') : '') + ((s.f + 1) * 100 + roomIndex(s.f, s.r, s.i)) : (s.f + 1) * 100 + (s.s < 0 ? 0 : N) + s.i + 1);
function ui() {
  document.body.dataset.mode = mode;
  $$('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  $$('[data-cut]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.cut === cut));
  $$('[data-half]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.half === half));
  $('#night').setAttribute('aria-pressed', !!night);
  $('#rname').textContent = `${TX[lang].room} ${roomNo(sel)}`; $('#rwhere').textContent = `${TX[lang].floors[sel.f]}, ${TX[lang].side[+((isEco() ? sel.r : sel.s) > 0)]} · ${isEco() ? TX[lang].size[cfg()] : `3,5 × 5,5 m + ${TX[lang].mezz}`}`;
  $$('button[data-plan]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.plan === plan));
}
$$('[data-view]').forEach((b) => (b.onclick = () => { const k = b.dataset.view; if (at(k).look && !at(k).room && cut >= 0) { cut = -1; planeTo = 15; U.uOpen.value = 99; } if (k === 'ensemble' && cut >= 0) return setCut(-1); if (at(k).look && at(k).room && half) setHalf(false); go(k); }));
const setHalf = (h) => { half = h; planeRTo = h ? 2.12 : 6; if (h && at(view).look) go('maquette'); ui(); wake(); };
$$('[data-cut]').forEach((b) => (b.onclick = () => setCut(+b.dataset.cut)));
$$('[data-half]').forEach((b) => (b.onclick = () => setHalf(!!+b.dataset.half)));
$$('button[data-plan]').forEach((b) => (b.onclick = () => setPlan(b.dataset.plan)));
$('#night').onclick = () => setNight(night ? 0 : 1); $('#enter').onclick = () => enter(sel); $('#back').onclick = leave;

let down = null; const ray = new THREE.Raycaster();
canvas.addEventListener('pointerdown', (e) => { down = down ? { off: 1 } : { x: e.clientX, y: e.clientY, t: performance.now() }; });
addEventListener('pointercancel', () => (down = null));
canvas.addEventListener('pointerup', (e) => {
  const d = down; down = null;
  if (!d || d.off || fly || mode !== 'kost' || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 500) return;
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam);
  const h = ray.intersectObjects(bld).find((q) => q.point.y < plane.constant); if (!h) return;
  const p = h.point.addScaledVector(ray.ray.direction, 0.06), ax = Math.abs(p.x);
  if (isEco()) { const s = solo() ? -1 : Math.sign(p.x), x = p.x - E.LOT * s, r = Math.sign(x), i = Math.floor((E.Z0 - p.z) / E.W), f = Math.max(0, Math.min(E.F - 1, Math.floor((p.y - E.Y0 + 0.15) / E.H))); if (Math.abs(x) < E.IN - 0.1 || Math.abs(x) > E.HW + 0.05 || i < 0 || i >= E.N || use(f, r, i) !== 'room') return; return enter({ f, s, r, i }); }
  if (ax < 2 || p.z > 1.9 || p.y > 12.6) return;
  enter({ f: Math.max(0, Math.min(2, Math.floor(p.y / H))), s: Math.sign(p.x), i: Math.max(0, Math.min(N - 1, Math.floor(-p.z / W))) });
});
ctl.addEventListener('change', () => wake(2)); ctl.addEventListener('start', () => wake(30));

/* ---------- boucle : on ne dessine que si quelque chose bouge ---------- */
function layout() {
  const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h;
  const wide = w >= 900, pad = wide ? 0 : $('#dock').offsetHeight - $('#top').offsetHeight * 0.8;
  cam.setViewOffset(w, h, wide ? -150 : 0, pad / 2, w, h); cam.updateProjectionMatrix(); wake(4);
}
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const dayFog = new THREE.Color(0.56, 0.72, 0.84), nFog = new THREE.Color(0.2, 0.17, 0.24), cSun = new THREE.Color(0xfff0d8), cMoon = new THREE.Color(0x7f9ad8);
function light() { const skyOut = bgOut;
  const n = U.uNight.value; sun.intensity = 3.4 * (1 - n) + 0.55 * n; sun.color.copy(cSun).lerp(cMoon, n); hemi.intensity = 1.25 * (1 - n) + 0.17 * n; S.environmentIntensity = 0.35 * (1 - n) + 0.05 * n; S.fog.color.copy(dayFog).lerp(nFog, n);
  for (const m of glow) { m.lit.emissiveIntensity = 0.06 + 1.25 * n; m.lamp.emissiveIntensity = 1.2 + 2.2 * n; }
  key.intensity = 2.1 * (1 - n) + 0.22 * n; key.color.set(0xfff3e2).lerp(cMoon, n); fill.intensity = 1.55 * (1 - n) + 0.4 * n; I.environmentIntensity = 0.45 * (1 - n) + 0.1 * n; p1.intensity = 5 + 11 * n; p2.intensity = 2.6 + 4 * n; p3.intensity = 2 + 2 * n; if (isEco()) { p1.intensity *= 0.6; p2.intensity *= 0.5; p3.intensity *= 0.45; fill.intensity *= 0.86; } skyOut.set('#cfd3d3').lerp(new THREE.Color('#1b1d26'), n);
}
let last = 0; const skyOut = I.background, skyIn = [new THREE.Color('#9cc3e4'), new THREE.Color('#12172a')];
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const near = (a, b, r) => (still || Math.abs(a - b) < 0.004 ? b : a + (b - a) * (1 - Math.exp(-dt * r)));
  if (plane.constant !== planeTo) { plane.constant = near(plane.constant, planeTo, 5); R.shadowMap.needsUpdate = true; wake(); }
  if (planeR.constant !== planeRTo) { planeR.constant = near(planeR.constant, planeRTo, 6); R.shadowMap.needsUpdate = true; wake(); }
  if (U.uNight.value !== nightTo) { U.uNight.value = near(U.uNight.value, nightTo, 5); light(); wake(); }
  if (fly) {
    fly.t = Math.min(1, fly.t + dt / fly.d); const e = ease(fly.t);
    cam.position.lerpVectors(fly.p0, fly.o.p, e); const t = fly.t0.clone().lerp(fly.t1, e); cam.lookAt(t); cam.fov = fly.f0 + (fly.o.fov - fly.f0) * e; cam.updateProjectionMatrix(); wake();
    if (fly.t === 1) { const { o, k } = fly; fly = null; ctl.target.copy(o.t); setLimits(o, k); ctl.enabled = true; ctl.update(); }
  } else ctl.update();
  if (dirty > 0) { dirty--; const inside = at(view).look; I.background = inside ? skyIn[night] : skyOut; R.render(mode === 'room' ? I : S, cam); }
}
addEventListener('resize', layout);
canvas.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; wake(5); });

setTimeout(() => {
  const t0 = performance.now(); ambience(); show(); const t1 = performance.now(); ui(); layout(); go('ensemble', true); R.shadowMap.needsUpdate = true;
  requestAnimationFrame((t) => { last = t; frame(t); const t2 = performance.now(); R.getContext().finish(); window.__t = { construction: Math.round(t1 - t0), image: Math.round(t2 - t1), gpu: Math.round(performance.now() - t2) }; requestAnimationFrame(() => { $('#load').classList.add('off'); document.documentElement.dataset.ready = '1'; }); });
}, 30);
window.__k = { scene: () => (mode === 'room' ? I : S), go, setPlan, setCut, setNight, setHalf, enter, leave, cam, ctl, R, info: () => R.info.render, get busy() { return !!fly || dirty > 0; } };
