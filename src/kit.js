// Outils : textures dessinées, matériaux, lots de géométrie, occlusion en volume.
import * as THREE from 'three';

/* ---------- textures (canvas, aucune image externe) ---------- */
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cv = (w, h, fn) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  return c;
};
const tex = (c, metres, metresY = metres) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / metres, 1 / metresY);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const speck = (g, w, h, n, a) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${a * rnd()})` : `rgba(0,0,0,${a * rnd()})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
};
const paver = () => cv(512, 512, (g, w, h) => {
  g.fillStyle = '#8f9294'; g.fillRect(0, 0, w, h);
  const s = 64;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = 168 + rnd() * 46;
    g.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    const two = (x + y) % 2;
    if (two) { g.fillRect(x * s + 2, y * s + 2, s - 4, s / 2 - 3); const u = v - 18 + rnd() * 30; g.fillStyle = `rgb(${u},${u},${u + 3})`; g.fillRect(x * s + 2, y * s + s / 2 + 1, s - 4, s / 2 - 3); }
    else { g.fillRect(x * s + 2, y * s + 2, s / 2 - 3, s - 4); const u = v - 18 + rnd() * 30; g.fillStyle = `rgb(${u},${u},${u + 3})`; g.fillRect(x * s + s / 2 + 1, y * s + 2, s / 2 - 3, s - 4); }
  }
  speck(g, w, h, 5000, 0.1);
});
const wood = (base, dark) => cv(256, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.strokeStyle = dark;
  for (let i = 0; i < 70; i++) {
    g.globalAlpha = 0.08 + rnd() * 0.22; g.lineWidth = 0.6 + rnd() * 2.4;
    const x = rnd() * w, k = rnd() * 10;
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + k, h * 0.3, x - k, h * 0.6, x, h); g.stroke();
  }
  g.globalAlpha = 1;
});
const plank = () => cv(512, 512, (g, w, h) => {
  g.fillStyle = '#d9d0c0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const v = rnd();
    g.fillStyle = v > 0.6 ? 'rgba(122,104,82,.5)' : v > 0.3 ? 'rgba(255,252,245,.6)' : 'rgba(168,150,124,.45)';
    g.fillRect(rnd() * w, rnd() * h, 1.5 + rnd() * 4, 60 + rnd() * 240);
  }
  g.strokeStyle = 'rgba(90,76,60,.35)'; g.lineWidth = 1.5;
  for (let x = 0; x <= w; x += 85.3) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
});
const marble = () => cv(512, 512, (g, w, h) => {
  g.fillStyle = '#f3f2f0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    let x = rnd() * w, y = rnd() * h, a = 0.6 + rnd() * 0.7;
    g.strokeStyle = `rgba(70,72,80,${0.15 + rnd() * 0.4})`;
    for (let k = 0; k < 26; k++) {
      g.lineWidth = 0.4 + rnd() * 2.6;
      g.beginPath(); g.moveTo(x, y);
      a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * 17; y += Math.sin(a) * 17;
      g.lineTo(x, y); g.stroke();
    }
  }
  g.strokeStyle = 'rgba(120,120,125,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
});
const hexa = () => cv(312, 540, (g, w, h) => {
  g.fillStyle = '#55585c'; g.fillRect(0, 0, w, h);
  const R = 58, dx = 104, dy = 90;
  for (let r = -1; r < 8; r++) for (let q = -1; q < 5; q++) {
    const cx = q * dx + (r & 1 ? dx / 2 : 0), cy = r * dy;
    g.beginPath();
    for (let i = 0; i < 6; i++) { const t = Math.PI / 6 + (i * Math.PI) / 3; g.lineTo(cx + Math.cos(t) * R, cy + Math.sin(t) * R); }
    g.closePath(); g.fillStyle = '#f1f1ef'; g.fill();
  }
});
const tile = () => cv(256, 256, (g, w, h) => { g.fillStyle = '#b5ada0'; g.fillRect(0, 0, w, h); for (const x of [0, 128]) for (const y of [0, 128]) { const v = 226 + rnd() * 10; g.fillStyle = `rgb(${v},${v - 5},${v - 15})`; g.fillRect(x + 1, y + 1, 126, 126); } speck(g, w, h, 900, 0.05); });
const stone = () => cv(512, 512, (g, w, h) => {
  g.fillStyle = '#b9b9b6'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 16; y++) {
    let x = -rnd() * 60;
    while (x < w) {
      const l = 50 + rnd() * 90, v = 206 + rnd() * 42;
      g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(x, y * 32 + 1, l - 2, 30); x += l;
    }
  }
  speck(g, w, h, 4000, 0.12);
});
const stucco = () => cv(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speck(g, w, h, 3500, 0.035); });
const asphalt = () => cv(512, 512, (g, w, h) => { g.fillStyle = '#6a6865'; g.fillRect(0, 0, w, h); speck(g, w, h, 16000, 0.22); });
const grass = () => cv(256, 256, (g, w, h) => {
  g.fillStyle = '#7f9a58'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(60,92,40,.28)' : 'rgba(176,190,110,.24)'; g.fillRect(rnd() * w, rnd() * h, 1.4, 3); }
});
const brick = () => cv(256, 256, (g, w, h) => {
  g.fillStyle = '#c9bcae'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = `hsl(14,${42 + rnd() * 12}%,${40 + rnd() * 12}%)`; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); }
});
const roofTile = () => cv(256, 256, (g, w, h) => {
  g.fillStyle = '#a9573a'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) { g.fillStyle = 'rgba(50,15,5,.35)'; g.fillRect(0, y * 32, w, 5); for (let x = 0; x < 8; x++) { g.fillStyle = `rgba(255,190,150,${rnd() * 0.18})`; g.fillRect(x * 32, y * 32 + 5, 30, 27); } }
});
// Claustra blanc (« roster ») : les trous sont vraiment découpés
const roster = () => cv(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  const c = 128;
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(c, c); g.rotate((i * Math.PI) / 2);
    g.beginPath(); g.ellipse(0, -62, 24, 46, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-112, -112); g.lineTo(-52, -112); g.quadraticCurveTo(-66, -66, -112, -52); g.fill();
    g.restore();
  }
});
const frond = () => cv(512, 128, (g, w, h) => {
  g.lineCap = 'round';
  for (let i = 0; i < 74; i++) {
    const x = 8 + i * 6.6, l = Math.sin(Math.min(1, (i + 6) / 80) * Math.PI) * 58 + 5;
    for (const s of [-1, 1]) {
      g.strokeStyle = `hsl(${84 + rnd() * 16},${36 + rnd() * 14}%,${24 + rnd() * 14}%)`; g.lineWidth = 3.6;
      g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + 12, 64 + s * l * 0.5, x + 26, 64 + s * l); g.stroke();
    }
  }
  g.strokeStyle = '#8a9450'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(500, 64); g.stroke();
});
const leaves = () => cv(256, 256, (g, w, h) => {
  for (let i = 0; i < 170; i++) {
    const t = rnd(), y = h - t * h * 0.94 - 6, r = (1 - t * 0.75) * 92;
    g.save(); g.translate(w / 2 + (rnd() - 0.5) * 2 * r, y); g.rotate(rnd() * 6);
    g.fillStyle = `hsl(${96 + rnd() * 26},${34 + rnd() * 18}%,${18 + rnd() * 24}%)`;
    g.beginPath(); g.ellipse(0, 0, 15, 6, 0, 0, 7); g.fill(); g.restore();
  }
});
const sign = (t, bg, fg) => cv(768, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = '600 84px "Barlow Condensed", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 5, w - 50); });
const art = (k) => cv(256, 340, (g, w, h) => {
  g.fillStyle = '#efece6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = k ? (rnd() > 0.72 ? '#c99a2e' : '#26222b') : '#1b1b1d';
    g.globalAlpha = 0.5 + rnd() * 0.5; g.beginPath();
    g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 56, 6 + rnd() * 26, rnd() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
});

/* ---------- lumières analytiques + occlusion, injectées dans chaque matériau ---------- */
export const U = {
  uNight: { value: 0 }, uLamp: { value: 1 },
  uOpen: { value: 99 }, // au-dessus de cette hauteur, le plafond a été retiré : on éclaircit
  uCutCol: { value: new THREE.Color().setHex(0xf0b01a, THREE.LinearSRGBColorSpace) },
};
const patch = (m, ao, lamps) => {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, ao);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vNo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position; vNo=normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vP; varying vec3 vNo;
        uniform highp sampler3D uAO; uniform vec3 uMin,uSize; uniform float uR1,uR2,uNight,uLamp,uOpen; uniform vec3 uCutCol; ${lamps === 'eco' ? 'uniform vec4 uE; uniform float uRear;' : ''}`)
      .replace('#include <aomap_fragment>', `
        vec3 nn=normalize(vNo);
        float o1=texture(uAO,(vP+nn*uR1-uMin)/uSize).r, o2=texture(uAO,(vP+nn*uR2-uMin)/uSize).g;
        float occ=clamp(1.-o1*1.15,.25,1.)*clamp(1.-o2*1.5,.3,1.);
        occ=mix(occ,1.,.65*step(uOpen,vP.y));
        reflectedLight.indirectDiffuse*=occ; reflectedLight.indirectSpecular*=occ;
        reflectedLight.directDiffuse*=mix(1.,occ,.25);
        ${lamps === 'eco' ? `{
          vec3 p=vP+nn*.03; float xl=abs(p.x)-uE.x; float fl=floor((p.y-.3)/3.); float dy=2.82-(p.y-.3-3.*fl);
          if(p.y>.25&&p.y<9.5){ float m=step(abs(xl),uE.z+.06)*step(uRear,p.z)*step(p.z,uE.w+.1);
            vec3 L=vec3(-xl*sign(p.x),dy,mod(uE.w-p.z,uE.y)-uE.y*.5); float d=length(L); float l=m*max(dot(nn,L/d),0.)/(1.+d*d*.4);
            reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.74,.44)*l*mix(.55,2.2,uNight)*uLamp; }
          }` : lamps ? `{
          vec3 p=vP+nn*.03; float ax=abs(p.x); float fl=floor(p.y/4.2);
          float dy=3.8-(p.y-4.2*fl);
          if(p.y>0.&&p.y<12.6){
            float m=step(2.2,ax)*step(ax,4.64)*step(-42.3,p.z)*step(p.z,.1);
            vec3 L=vec3((3.5-ax)*sign(p.x),dy,mod(-p.z,3.5)-1.75); float d=length(L);
            float l=m*max(dot(nn,L/d),0.)/(1.+d*d*.32);
            vec3 L2=vec3((7.3-ax)*sign(p.x),dy,.75-p.z); float d2=length(L2);
            l+=step(-.12,p.z)*step(p.z,1.75)*step(4.3,ax)*step(4.2,p.y)*max(dot(nn,L2/d2),0.)/(1.+d2*d2*.25);
            float court=step(ax,2.6)*step(-42.,p.z)*step(p.z,-.5)*max(nn.y,.25)*.05*exp(-max(p.y,0.)*.1);
            reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.74,.44)*(l+court)*mix(.5,2.3,uNight)*uLamp;
          }}` : ''}`)
      // Matière coupée : les faces arrière vues dans la coupe deviennent un aplat plein
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        ${m.userData.solid ? 'if(!gl_FrontFacing) gl_FragColor=vec4(uCutCol*mix(1.,.55,uNight),1.);' : ''}`);
    if (m.userData.solid) s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '');
  };
  m.customProgramCacheKey = () => `${lamps}${!!m.userData.solid}`;
  return m;
};

/* ---------- lot : des milliers de boîtes fusionnées par matériau ---------- */
export class Batch {
  constructor() { this.m = new Map(); this.occ = []; }
  buf(k) { let b = this.m.get(k); if (!b) this.m.set(k, (b = { p: [], n: [], u: [], c: [], i: [] })); return b; }
  // coins opposés, dans n'importe quel ordre
  box(k, x0, y0, z0, x1, y1, z1, col = 0xffffff, occ = true) {
    const a = [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], b = [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)];
    const B = this.buf(k), C = new THREE.Color(col);
    for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) {
      const q = B.p.length / 3, u = (ax + 1) % 3, v = (ax + 2) % 3;
      for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const P = [0, 0, 0]; P[ax] = s ? b[ax] : a[ax]; P[u] = i ? b[u] : a[u]; P[v] = j ? b[v] : a[v];
        const N = [0, 0, 0]; N[ax] = s ? 1 : -1;
        B.p.push(...P); B.n.push(...N); B.c.push(C.r, C.g, C.b);
        ax === 0 ? B.u.push(P[2], P[1]) : ax === 1 ? B.u.push(P[0], P[2]) : B.u.push(P[0], P[1]);
      }
      s ? B.i.push(q, q + 1, q + 2, q, q + 2, q + 3) : B.i.push(q, q + 2, q + 1, q, q + 3, q + 2);
    }
    if (occ) this.occ.push([...a, ...b]);
  }
  geo(k, g, mat, col = 0xffffff) {
    const B = this.buf(k), C = new THREE.Color(col), q = B.p.length / 3;
    g = g.clone(); if (mat) g.applyMatrix4(mat);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      B.p.push(p.getX(i), p.getY(i), p.getZ(i)); B.n.push(n.getX(i), n.getY(i), n.getZ(i));
      B.u.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); B.c.push(C.r, C.g, C.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) B.i.push(q + g.index.getX(i));
    else for (let i = 0; i < p.count; i++) B.i.push(q + i);
  }
  // quadrilatère orienté : coin + deux côtés, visible du seul côté de U×V
  quad(k, o, U_, V_, col = 0xffffff) {
    const a = new THREE.Vector3(...U_), b = new THREE.Vector3(...V_), n = a.clone().cross(b).normalize(), B = this.buf(k), C = new THREE.Color(col), q = B.p.length / 3;
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const P = [0, 1, 2].map((d) => o[d] + i * U_[d] + j * V_[d]);
      B.p.push(...P); B.n.push(n.x, n.y, n.z); B.u.push(i * a.length(), j * b.length()); B.c.push(C.r, C.g, C.b);
    }
    B.i.push(q, q + 1, q + 2, q, q + 2, q + 3);
  }
  build(mats, parent) {
    for (const [k, b] of this.m) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.i);
      if (!mats[k]) throw new Error('matériau ' + k);
      const o = new THREE.Mesh(g, mats[k]);
      o.castShadow = !mats[k].userData.noCast; o.receiveShadow = true; o.name = k;
      parent.add(o);
    }
    return parent;
  }
}
export const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

/* ---------- occlusion : occupation de l'espace floutée à deux échelles, dans une texture 3D ---------- */
export function volumeAO(occ, min, max, step, r1, r2) {
  const N = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step)), [X, Y, Z] = N;
  const src = new Float32Array(X * Y * Z);
  for (const b of occ) {
    const lo = [0, 1, 2].map((i) => Math.max(0, Math.floor((b[i] - min[i]) / step))), hi = [0, 1, 2].map((i) => Math.min(N[i] - 1, Math.floor((b[i + 3] - min[i]) / step)));
    const cover = (i, k) => Math.max(0, Math.min(b[i + 3], min[i] + (k + 1) * step) - Math.max(b[i], min[i] + k * step)) / step;
    for (let z = lo[2]; z <= hi[2]; z++) { const cz = cover(2, z); for (let y = lo[1]; y <= hi[1]; y++) { const cy = cz * cover(1, y); for (let x = lo[0]; x <= hi[0]; x++) { const i = x + X * (y + Y * z); src[i] = Math.min(1, src[i] + cy * cover(0, x)); } } }
  }
  const blur = (from, r) => {
    let a = from.slice(), t = new Float32Array(a.length);
    for (const [n, st, o1, s1, o2, s2] of [[X, 1, Y, X, Z, X * Y], [Y, X, X, 1, Z, X * Y], [Z, X * Y, X, 1, Y, X]]) {
      for (let q = 0; q < o2; q++) for (let p = 0; p < o1; p++) {
        const base = p * s1 + q * s2; let sum = 0;
        const at = (k) => a[base + Math.max(0, Math.min(n - 1, k)) * st];
        for (let k = -r; k <= r; k++) sum += at(k);
        for (let k = 0; k < n; k++) { t[base + k * st] = sum / (2 * r + 1); sum += at(k + r + 1) - at(k - r); }
      }
      [a, t] = [t, a];
    }
    return a;
  };
  const A = blur(blur(src, r1), 1), B = blur(src, r2), d = new Uint8Array(src.length * 2);
  for (let i = 0; i < src.length; i++) { d[i * 2] = A[i] * 255; d[i * 2 + 1] = B[i] * 255; }
  const t = new THREE.Data3DTexture(d, X, Y, Z);
  t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return { uAO: { value: t }, uMin: { value: new THREE.Vector3(...min) }, uSize: { value: new THREE.Vector3(X, Y, Z).multiplyScalar(step) }, uR1: { value: (r1 + 1) * step }, uR2: { value: (r2 + 0.5) * step } };
}

/* ---------- jeu de matériaux ---------- */
let T;
export function materials(ao, lamps, plane) {
  T ??= {
    paver: tex(paver(), 2.4), wood: tex(wood('#a9561f', '#4a1d05'), 0.9, 1.8), oak: tex(wood('#c98a45', '#7d4a18'), 0.8, 1.6), pale: tex(wood('#c9b08d', '#8a6f4c'), 0.8, 1.6),
    plank: tex(plank(), 1.6), marble: tex(marble(), 1.5), hexa: tex(hexa(), 0.45, 0.78), tile: tex(tile(), 0.8), stone: tex(stone(), 1.8), stucco: tex(stucco(), 2), asphalt: tex(asphalt(), 5), grass: tex(grass(), 5),
    brick: tex(brick(), 0.8), roof: tex(roofTile(), 2.2), roster: tex(roster(), 0.4), frond: tex(frond(), 1), leaves: tex(leaves(), 1), art0: tex(art(0), 1), art1: tex(art(1), 1),
    sign0: tex(sign('LAUNDRY KOIN', '#1f6b57', '#ffffff'), 3, 0.5), sign1: tex(sign('WARUNG', '#b9381f', '#ffffff'), 3, 0.5), sign2: tex(sign('AIR MINUM', '#1f6f9e', '#ffffff'), 3, 0.5),
  };
  const S = (o, solid = true) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: solid ? THREE.DoubleSide : THREE.FrontSide, shadowSide: THREE.DoubleSide, ...o });
    if (plane) { m.clippingPlanes = [plane]; m.clipShadows = true; }
    m.userData.solid = solid; return patch(m, ao, lamps);
  };
  const shell = (o) => { const m = S({ ...o }, false); m.userData.noCast = true; return m; };
  const leaf = (o) => S({ side: THREE.DoubleSide, alphaTest: 0.4, roughness: 0.8, ...o }, false);
  return {
    paint: S({ map: T.stucco }), gloss: S({ roughness: 0.22, metalness: 0.05 }), metal: S({ roughness: 0.38, metalness: 0.75 }), iron: S({ roughness: 0.5, metalness: 0.3 }),
    wood: S({ map: T.wood, roughness: 0.5 }), oak: S({ map: T.oak, roughness: 0.5 }), pale: S({ map: T.pale, roughness: 0.6 }), stone: S({ map: T.stone }), brick: S({ map: T.brick }), roof: S({ map: T.roof }),
    marble: S({ map: T.marble, roughness: 0.25 }), plank: S({ map: T.plank, roughness: 0.55 }), hexa: S({ map: T.hexa, roughness: 0.35 }), tile: S({ map: T.tile, roughness: 0.35 }),
    paver: S({ map: T.paver, roughness: 0.75 }), asphalt: S({ map: T.asphalt, roughness: 0.95 }), grass: S({ map: T.grass, roughness: 1 }),
    glass: S({ roughness: 0.08, metalness: 0.2 }), lit: S({ roughness: 0.4, emissive: 0xffc67a, emissiveIntensity: 0.1 }), lamp: S({ emissive: 0xffe2b0, emissiveIntensity: 1.6 }),
    clear: Object.assign(shell({ roughness: 0.15, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide })), fabric: S({ roughness: 1 }), roster: leaf({ map: T.roster }), frond: leaf({ map: T.frond }), leaves: leaf({ map: T.leaves }),
    shell: shell({ map: T.stucco }), shellMarble: shell({ map: T.marble, roughness: 0.25 }), art0: shell({ map: T.art0 }), art1: shell({ map: T.art1 }), sign0: shell({ map: T.sign0 }), sign1: shell({ map: T.sign1 }), sign2: shell({ map: T.sign2 }), glow: shell({ emissive: 0xffffff, emissiveIntensity: 0.75 }),
  };
}
