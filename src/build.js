// Le bâtiment, le terrain et la chambre. Cotes de la vidéo : terrain 20 × 50 m, chambres 3,5 × 5,5 m,
// cour de 5 m, parking 20 × 9 m. Repère : x = largeur (0 = milieu de la cour), z = 0 en façade, vers le fond en négatif.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Batch, M4, rnd } from './kit.js';

export const H = 4.2, W = 3.5, D = 5.5, N = 12, LEN = N * W; // 12 chambres par aile et par étage
const C = { band: '#bcbfbf', wall: '#9b9e9f', dark: '#54575a', seam: '#a9acad', white: '#f3f3f1', iron: '#1d1f21', col: '#a9acac', frame: '#17181a' };

/* ---------- mobilier d'une chambre : u = largeur, h = hauteur, v = profondeur depuis la coursive ---------- */
function furnish(B, map, full) {
  const b = (k, u0, h0, v0, u1, h1, v1, c, occ = full) => B.box(k, ...map(u0, h0, v0), ...map(u1, h1, v1), c, occ);
  // escalier
  for (let i = 0; i < 12; i++) b('oak', 0.02, full ? 0 : i * 0.19, 0.45 + i * 0.235, 0.85, (i + 1) * 0.1917, 0.45 + (i + 1) * 0.235);
  const soft = (u0, h0, v0, u1, h1, v1, c, r = 0.06) => { if (!full) return b('fabric', u0, h0, v0, u1, h1, v1, c); const p = map((u0 + u1) / 2, (h0 + h1) / 2, (v0 + v1) / 2); B.geo('fabric', new RoundedBoxGeometry(u1 - u0, h1 - h0, v1 - v0, 4, r), M4(...p), c); B.occ.push([p[0] - (u1 - u0) / 2, h0, p[2] - (v1 - v0) / 2, p[0] + (u1 - u0) / 2, h1, p[2] + (v1 - v0) / 2]); };
  // canapé
  soft(0.98, 0.12, 0.85, 1.78, 0.42, 2.85, '#77777b');
  soft(0.98, 0.3, 0.85, 1.2, 0.82, 2.85, '#6b6b70');
  soft(0.98, 0.2, 0.85, 1.78, 0.62, 1.03, '#6b6b70'); soft(0.98, 0.2, 2.67, 1.78, 0.6, 2.85, '#6b6b70');
  // réfrigérateur, meuble télé, cuisine
  b('gloss', 0.96, 0.03, 2.95, 1.48, 1.75, 3.46, '#d5d8da');
  b('pale', 3.08, 0.16, 1.05, 3.48, 0.5, 2.45);
  b('gloss', 3.3, 0.6, 1.3, 3.34, 1.16, 2.2, '#0c0d0f');
  b('pale', 2.92, 0.08, 2.7, 3.48, 0.86, 4.5); b('gloss', 2.9, 0.86, 2.68, 3.48, 0.9, 4.52, '#f4f4f2');
  b('gloss', 2.98, 0.9, 2.82, 3.4, 0.915, 3.35, '#141517'); b('gloss', 2.98, 0.9, 3.55, 3.4, 0.915, 4.2, '#141517');
  // salle d'eau
  b('paint', 1.44, 0, 4.4, 1.54, 2.2, 5.5, C.white); b('paint', 0, 0, 3.5, 1.54, 2.2, 3.58, C.white); b('paint', 1.44, 0, 3.5, 1.54, 2.2, 3.68, C.white); b('paint', 1.44, 2.02, 3.6, 1.54, 2.2, 4.4, C.white);
  b('oak', 0.03, 0.1, 3.62, 0.5, 0.74, 4.3); b('gloss', 0.05, 0.74, 3.7, 0.46, 0.88, 4.2, '#ffffff');
  b('gloss', 0.32, 0, 4.86, 0.68, 0.4, 5.3, '#ffffff'); b('gloss', 0.3, 0.38, 5.22, 0.7, 0.82, 5.44, '#ffffff');
  // buanderie au fond
  b('paint', 1.54, 0, 4.56, 1.72, 2.2, 4.64, C.white); b('paint', 2.58, 0, 4.56, 3.5, 2.2, 4.64, C.white); b('paint', 1.72, 2.08, 4.56, 2.58, 2.2, 4.64, C.white);
  b('gloss', 2.84, 0.02, 4.82, 3.44, 0.86, 5.36, '#eceeef');
  // mezzanine
  const m = 2.2;
  b('paint', 0.95, m, 3, 3.5, m + 0.08, 5.5, C.white); b('paint', 0, m, 3.27, 0.95, m + 0.08, 5.5, C.white);
  b('oak', 0.95, m + 0.08, 3, 3.5, m + 0.1, 5.5); b('oak', 0, m + 0.08, 3.27, 0.95, m + 0.1, 5.5);
  b('oak', 1.62, m + 0.1, 3.98, 3.46, m + 0.3, 5.36); soft(1.66, m + 0.28, 4.01, 3.44, m + 0.48, 5.33, '#f4f3f0'); soft(1.61, m + 0.24, 3.95, 2.82, m + 0.55, 5.38, '#2b2c30', 0.1); if (full) soft(2.62, m + 0.42, 3.96, 2.9, m + 0.585, 5.37, '#37383d', 0.075);
  b('gloss', 0.02, m + 0.1, 4.92, 0.92, 3.95, 5.48, '#f2f1ee');
}

/* ---------- petites pièces partagées ---------- */
export const cyl = (r, h, n = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
export function shrub(B, x, y, z, s) {
  const g = new THREE.PlaneGeometry(0.62 * s, 1 * s); g.translate(0, 0.5 * s, 0);
  for (let i = 0; i < 3; i++) B.geo('leaves', g, M4(x, y, z, 0, (i * Math.PI) / 3 + rnd(), 0));
}
export function palm(B, x, z, h, lean = 0.5) {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, -0.2, z), new THREE.Vector3(x + lean * 0.2, h * 0.5, z), new THREE.Vector3(x + lean, h, z));
  B.geo('paint', new THREE.TubeGeometry(curve, 9, 0.13, 8), null, '#8b7a64');
  for (let i = 0; i < 17; i++) {
    const l = 2.5 + rnd() * 0.9, g = new THREE.PlaneGeometry(l, 0.95, 8, 1); g.translate(l / 2, 0, 0); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, up = 0.25 + rnd() * 0.75;
    for (let k = 0; k < p.count; k++) { const t = p.getX(k) / l; p.setY(k, t * up * 1.6 - t * t * (1.6 + up) - Math.abs(p.getZ(k)) * 0.35); p.setX(k, p.getX(k) * (1 - t * 0.22)); }
    g.computeVertexNormals(); B.geo('frond', g, M4(x + lean, h, z, 0, i * 2.399, 0));
  }
}
function car(B, x, z, ry, col, y = -0.12) {
  const at = M4(x, y, z, 0, ry, 0), put = (k, g, m, c) => B.geo(k, g, at.clone().multiply(m), c);
  const S = (pts) => { const s = new THREE.Shape(); pts.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); s.closePath(); return s; };
  const ex = (s, w, bev) => { const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * bev, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(w - 2 * bev) / 2); return g; };
  const body = new THREE.Shape(); body.moveTo(-2.05, 0.3);
  body.lineTo(-1.72, 0.3); body.absarc(-1.32, 0.33, 0.4, Math.PI, 0, true); body.lineTo(0.92, 0.3); body.absarc(1.32, 0.33, 0.4, Math.PI, 0, true); body.lineTo(2.02, 0.3);
  body.quadraticCurveTo(2.14, 0.62, 1.98, 0.76); body.quadraticCurveTo(1.5, 0.93, 0.95, 0.97); body.lineTo(-1.9, 1.0); body.quadraticCurveTo(-2.12, 0.8, -2.05, 0.3);
  put('gloss', ex(body, 1.74, 0.07), M4(0, 0, 0), col);
  put('glass', ex(S([[-1.82, 0.98], [-1.42, 1.42], [0.1, 1.44], [0.98, 0.96]]), 1.5, 0.06), M4(0, 0, 0), '#15191d');
  put('gloss', ex(S([[-1.5, 1.4], [-1.35, 1.49], [-0.05, 1.5], [0.14, 1.42]]), 1.42, 0.05), M4(0, 0, 0), col);
  for (const a of [-1.32, 1.32]) for (const s of [-1, 1]) {
    put('fabric', cyl(0.33, 0.22, 22), M4(a, 0.33, s * 0.78, Math.PI / 2), '#17181a'); put('metal', cyl(0.2, 0.235, 12), M4(a, 0.33, s * 0.78, Math.PI / 2), '#c4c7ca');
  }
  for (const s of [-1, 1]) { put('gloss', new THREE.BoxGeometry(0.1, 0.12, 0.38), M4(2.05, 0.7, s * 0.6), '#fbfbf5'); put('gloss', new THREE.BoxGeometry(0.1, 0.14, 0.36), M4(-2.06, 0.78, s * 0.62), '#a3150f'); }
}
export function moto(B, x, z, ry, col) {
  const at = M4(x, -0.12, z, 0, ry, 0), put = (k, g, m, c) => B.geo(k, g, at.clone().multiply(m), c), bx = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  for (const a of [-0.6, 0.62]) { put('fabric', new THREE.TorusGeometry(0.23, 0.055, 8, 20), M4(a, 0.28, 0), '#141414'); put('metal', cyl(0.12, 0.07, 10), M4(a, 0.28, 0, Math.PI / 2), '#9a9da0'); }
  put('gloss', bx(0.72, 0.24, 0.24), M4(-0.42, 0.6, 0, 0, 0, 0.1), col); put('fabric', bx(0.72, 0.1, 0.27), M4(-0.36, 0.77, 0, 0, 0, 0.06), '#1b1b1c');
  put('gloss', bx(0.5, 0.09, 0.27), M4(0.12, 0.34, 0), '#2a2a2c'); put('gloss', bx(0.11, 0.6, 0.32), M4(0.46, 0.68, 0, 0, 0, 0.32), col);
  put('gloss', bx(0.2, 0.17, 0.24), M4(0.4, 1.0, 0), col); put('iron', cyl(0.018, 0.62, 6), M4(0.33, 1.06, 0, Math.PI / 2), '#1a1a1a');
}

export function house(G, x, z, w, d, h, c) {
    G.box('paint', x - w / 2, -0.2, z - d / 2, x + w / 2, h, z + d / 2, c);
    const g = new THREE.ConeGeometry(0.7071, 1, 4, 1); g.rotateY(Math.PI / 4); G.geo('roof', g.toNonIndexed(), M4(x, h + 1.1, z, 0, 0, 0, w + 1.2, 2.2, d + 1.2));
    for (let k = -1; k <= 1; k += 2) { G.box('glass', x + k * w * 0.26 - 0.6, 0.9, z + d / 2, x + k * w * 0.26 + 0.6, 2.3, z + d / 2 + 0.04, '#59666b', false); G.box('glass', x + w / 2, 0.9, z + k * d * 0.25 - 0.6, x + w / 2 + 0.04, 2.3, z + k * d * 0.25 + 0.6, '#59666b', false); }
    G.box('wood', x - 0.5, 0, z + d / 2, x + 0.5, 2.1, z + d / 2 + 0.05, '#ffffff', false);
}

/* ---------- immeuble ---------- */
export function kost() {
  const B = new Batch(), G = new Batch();
  const rail = (ax, c, from, to, y0, y1, step = 0.125) => { // garde-corps à barreaux, le long de x ou de z
    const bar = (a, b, ya, yb, t) => (ax === 'z' ? B.box('iron', c - t, ya, a, c + t, yb, b, C.iron, false) : B.box('iron', a, ya, c - t, b, yb, c + t, C.iron, false));
    const [a, b] = [Math.min(from, to), Math.max(from, to)];
    bar(a, b, y1 - 0.05, y1, 0.025); bar(a, b, y0 + 0.04, y0 + 0.07, 0.014);
    const n = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i <= n; i++) { const p = a + ((b - a) * i) / n; bar(p - 0.009, p + 0.009, y0, y1 - 0.05, 0.009); }
  };
  const BR = [[-22.75, -19.25], [-42, -39.4]]; // passerelles : au milieu et au fond
  const ST = [{ top: -22.75, s: 1 }, { top: -39.4, s: -1, dir: 1 }]; // escaliers : arrivée sur la passerelle, côté
  const RUN = 5.6, LAND = 1.25;
  const flight = (t) => { const d = t.dir || -1; return { top: t.top, bot: t.top + d * RUN, end: t.top + d * (RUN + LAND), d }; };

  for (const s of [1, -1]) {
    const X = (k, x0, y0, z0, x1, y1, z1, c, o) => B.box(k, s * x0, y0, z0, s * x1, y1, z1, c, o);
    for (let f = 0; f < 3; f++) {
      const y = f * H, top = y + H - 0.2;
      // planchers et sous-face blanche
      if (f) { X('paint', 2.5, y - 0.2, 0, 10, y - 0.02, -LEN, C.white); X('gloss', 2.5, y - 0.02, 0, 4.5, y, -LEN, '#dcdcd9'); }
      else X('gloss', 2.35, -0.12, 0, 4.5, 0, -LEN, '#e9e9e6');
      X('plank', 4.5, f ? y - 0.02 : -0.12, 0, 10, y, -LEN);
      // bandeau + garde-corps sur cour
      if (f) {
        const gaps = [...BR];
        for (const t of ST) if (t.s === s && f < 2) { const F = flight(t); gaps.push([Math.min(F.bot, F.end), Math.max(F.bot, F.end)]); }
        gaps.sort((a, b) => b[1] - a[1]);
        X('paint', 2.42, y - 0.55, 0, 2.56, y, -LEN, C.band); X('gloss', 2.38, y - 0.6, 0, 2.6, y - 0.55, -LEN, C.white, false);
        let z = 0; const seg = (a, b) => { if (a - b < 0.1) return; X('paint', 2.42, y, a, 2.56, y + 0.38, b, C.band); rail('z', s * 2.49, a, b, y + 0.38, y + 1.08); };
        for (const [lo, hi] of gaps) { seg(z, hi); z = lo; } seg(z, -LEN);
      }
      // poteaux et bacs plantés
      for (let i = 0; i <= N; i++) {
        const z = -i * W + (i === 0 ? -0.14 : i === N ? 0.14 : 0);
        X('paint', 2.42, f ? y : -0.12, z - 0.14, 2.7, top, z + 0.14, C.col);
        const free = !BR.some(([a, b]) => z > a - 0.5 && z < b + 0.5) && !ST.some((t) => { const F = flight(t); return t.s === s && z > Math.min(F.top, F.end) - 0.5 && z < Math.max(F.top, F.end) + 0.5; });
        if (f && i && i < N && free) { X('paint', 2.12, y - 0.36, z - 0.46, 2.6, y + 0.78, z + 0.46, '#b3b6b7'); X('fabric', 2.18, y + 0.78, z - 0.4, 2.54, y + 0.785, z + 0.4, '#4a3a2b', false); shrub(B, s * 2.34, y + 0.76, z, 0.95 + rnd() * 0.3); shrub(B, s * 2.34, y + 0.74, z + 0.25, 0.5); shrub(B, s * 2.34, y + 0.74, z - 0.25, 0.5); }
      }
      // chambres
      for (let i = 0; i < N; i++) {
        const map = s > 0 ? (u, h, v) => [4.5 + v, y + h, -(i + 1) * W + u] : (u, h, v) => [-4.5 - v, y + h, -i * W - u];
        const r = (k, u0, h0, v0, u1, h1, v1, c, o) => B.box(k, ...map(u0, h0, v0), ...map(u1, h1, v1), c, o), t = 0.12, h = H - 0.2;
        // mur sur coursive, percé : fenêtre, imposte, porte
        r('paint', 0, 0, 0, 0.9, h, t, C.wall); r('paint', 1.75, 0, 0, 2.2, h, t, C.wall); r('paint', 3.05, 0, 0, W, h, t, C.wall);
        r('paint', 0.9, 0, 0, 1.75, 0.85, t, C.wall); r('paint', 0.9, 2.15, 0, 1.75, 2.95, t, C.wall); r('paint', 0.9, 3.25, 0, 1.75, h, t, C.wall); r('paint', 2.2, 2.15, 0, 3.05, h, t, C.wall);
        const warm = rnd() > 0.3;
        for (const [a, b, c, d, n] of [[0.9, 1.75, 0.85, 2.15, 2], [0.9, 1.75, 2.95, 3.25, 3]]) {
          r(warm ? 'lit' : 'glass', a, c, 0.05, b, d, 0.07, warm ? '#cfd3d2' : '#8d999e', false);
          r('iron', a, c, -0.02, b, c + 0.05, 0.1, C.frame, false); r('iron', a, d - 0.05, -0.02, b, d, 0.1, C.frame, false);
          for (let q = 0; q <= n; q++) { const u = a + ((b - a - 0.05) * q) / n; r('iron', u, c, -0.02, u + 0.05, d, 0.1, C.frame, false); }
        }
        r('wood', 2.25, 0, 0.03, 3.0, 2.1, 0.08); r('wood', 2.2, 0, -0.02, 2.26, 2.15, 0.13, '#8a6a55'); r('wood', 2.99, 0, -0.02, 3.05, 2.15, 0.13, '#8a6a55'); r('wood', 2.2, 2.09, -0.02, 3.05, 2.15, 0.13, '#8a6a55');
        r('metal', 2.32, 0.98, -0.03, 2.36, 1.14, 0.03, '#d8d8d8', false); r('metal', 2.32, 1.05, -0.05, 2.46, 1.075, -0.03, '#d8d8d8', false);
        // unité de clim extérieure
        r('gloss', 2.35, 2.75, -0.34, 3.05, 3.24, -0.06, '#eeeeec', false); r('iron', 2.4, 2.7, -0.32, 2.44, 2.75, 0, C.iron, false); r('iron', 2.96, 2.7, -0.32, 3.0, 2.75, 0, C.iron, false);
        const [ax, ay, az] = map(2.62, 3, -0.345); B.geo('iron', cyl(0.19, 0.012, 20), M4(ax, ay, az, 0, 0, Math.PI / 2), '#33363a');
        // spots de la coursive
        const [lx, ly, lz] = map(1.75, h - 0.01, -1); B.geo('lamp', cyl(0.06, 0.02, 12), M4(lx, ly, lz));
        // refends et mur arrière percé (buanderie ouverte, fenêtre de mezzanine)
        r('paint', W - 0.06, 0, t, W, h, D, C.white); r('paint', 0, 0, t, 0.06, h, D, C.white);
        r('paint', 0, 0, D - t, 1.6, h, D, C.band); r('paint', 1.6, 0, D - t, 3.4, 1.1, D, C.band); r('paint', 3.4, 0, D - t, W, h, D, C.band); r('paint', 1.6, 2.2, D - t, 3.4, 2.95, D, C.band); r('paint', 1.6, 3.55, D - t, 3.4, h, D, C.band);
        r(warm ? 'lit' : 'glass', 1.6, 2.95, D - 0.08, 3.4, 3.55, D - 0.05, '#aeb8bb', false); r('iron', 2.48, 2.95, D - 0.1, 2.53, 3.55, D, C.frame, false);
        furnish(B, map, false);
      }
      // façade sur rue
      if (f) {
        X('paint', 2.42, y - 0.2, 0, 9.65, y, 1.6, C.white); X('gloss', 2.6, y, 0, 9.65, y + 0.01, 1.5, '#d8d8d5', false);
        X('paint', 2.42, y - 0.5, 1.5, 9.65, y + 0.28, 1.64, '#cbcdcc'); X('paint', 2.42, y - 0.5, 0, 2.56, y + 0.28, 1.64, '#cbcdcc');
        rail('x', 1.57 * 1, s * 2.5, s * 8.1, y + 0.28, y + 1.05); rail('z', s * 2.49, 0, 1.55, y + 0.28, y + 1.05);
        X('roster', 8.1, y + 0.28, 1.54, 9.65, y + 1.12, 1.6, '#ffffff', false);
        X('paint', 4.62, y, 0, 9.65, top, 0.1, C.dark);
        for (const x of [6.15, 7.75, 8.2]) X('gloss', x, y, 0.1, x + 0.045, top, 0.115, C.seam, false);
        for (const [a, b, h] of [[6.15, 7.75, 1.35], [6.15, 7.75, 3], [8.2, 9.6, 2.6], [4.62, 6.15, 2.6]]) X('gloss', a, y + h, 0.1, b, y + h + 0.045, 0.115, C.seam, false);
        X('paint', 4.5, y, 0, 4.62, top, 0.16, C.col);
      } else {
        X('paint', 4.5, 0, 0, 5.1, top, 0.1, C.band); X('paint', 5.1, 3.1, 0, 9.65, top, 0.1, C.band);
        for (let k = 0; k < 26; k++) X('iron', 5.1, k * 0.12, 0.02, 9.6, k * 0.12 + 0.1, k % 2 ? 0.055 : 0.08, '#5a5e61', false);
        X('paint', 5.1, 0, 0, 9.6, 3.1, 0.02, '#45484b');
      }
      X('paint', 2.42, f ? y + 0.28 : -0.12, 1.36, 2.7, top, 1.64, C.col);
      X('lamp', 7.2, top - 0.015, 0.7, 7.35, top, 0.85, '#ffffff', false);
    }
    // grand voile de pierre côté limite, toiture, acrotère
    X('stone', 9.65, -0.12, 0, 10, 13.75, 1.95);
    X('paint', 2.3, 12.4, 1.7, 10, 12.6, -LEN, C.white); X('paint', 2.3, 12.1, 1.55, 9.65, 13.3, 1.72, '#cbcdcc');
    X('paint', 2.24, 12.1, 1.72, 2.4, 13.3, -LEN, '#cbcdcc'); X('paint', 9.86, 12.4, 0, 10, 13.3, -LEN, C.band); X('paint', 2.24, 12.4, -LEN, 10, 13.3, -LEN - 0.14, C.band);
    X('oak', 2.6, 12.37, 0, 9.65, 12.4, 1.55, '#b98a5a', false);
    X('paint', 4.5, -0.12, -LEN, 10, 12.4, -LEN - 0.14, C.wall);
  }
  // passerelles
  for (const [lo, hi] of BR) for (const f of [1, 2, 3]) {
    const y = f * H;
    B.box('paint', -2.5, y - 0.2, lo, 2.5, y - (f < 3 ? 0.02 : 0), hi, C.white);
    if (f < 3) B.box('gloss', -2.5, y - 0.02, lo, 2.5, y, hi, '#dcdcd9');
    for (const [z, d] of [[hi, -1], [lo, 1]]) {
      const back = z === -42; const up = f < 3 ? 0.38 : 0.7;
      const st = ST.find((t) => Math.abs(t.top - z) < 0.01);
      const x0 = st && f < 3 && st.s < 0 ? -1.2 : -2.42, x1 = st && f < 3 && st.s > 0 ? 1.2 : 2.42;
      B.box('paint', -2.42, y - 0.55, z, 2.42, y - 0.02, z + d * 0.14, C.band);
      if (back) continue;
      B.box('paint', x0, y - 0.02, z, x1, y + up, z + d * 0.14, C.band); if (f < 3) rail('x', z + d * 0.07, x0, x1, y + 0.38, y + 1.08);
    }
    for (const x of [-1.2, 1.2]) B.geo('lamp', cyl(0.06, 0.02, 12), M4(x, y - 0.21, (lo + hi) / 2));
  }
  // escaliers : limon, marches, rampes
  for (const t of ST) {
    const F = flight(t), n = 23, x0 = t.s * 1.25, x1 = t.s * 2.38;
    for (let f = 0; f < 2; f++) {
      const y = f * H;
      for (let i = 0; i < n; i++) {
        const za = F.bot - (F.d * RUN * i) / n, zb = F.bot - (F.d * RUN * (i + 1)) / n, h = y + ((i + 1) * H) / n;
        B.box('paint', x0, Math.max(f ? y - 0.2 : -0.12, h - 0.34), za, x1, h - 0.03, zb, '#6a6d70'); B.box('paint', x0, h - 0.03, za, x1, h, zb, '#3c3f42', false);
        for (const x of [x0 + t.s * 0.03, x1 - t.s * 0.03]) { const zm = (za + zb) / 2; B.box('iron', x - 0.01, h, zm - 0.01, x + 0.01, h + 0.88, zm + 0.01, C.iron, false); }
      }
      const L = Math.hypot(RUN, H), a = Math.atan2(H, RUN) * F.d;
      for (const x of [x0 + t.s * 0.03, x1 - t.s * 0.03]) B.geo('iron', new THREE.BoxGeometry(0.05, 0.05, L), M4(x, y + H / 2 + 0.98, (F.top + F.bot) / 2, a, 0, 0), C.iron);
      if (f) { // palier de départ du deuxième étage
        B.box('paint', x0, y - 0.2, F.bot, t.s * 2.5, y, F.end, '#dcdcd9'); rail('z', x0, F.bot, F.end, y, y + 1.08); rail('x', F.end, x0, t.s * 2.42, y, y + 1.08);
      }
    }
  }
  // mur du fond et sa porte cintrée éclairée
  B.box('paint', -4.5, -0.12, -42, 4.5, 12.4, -42.14, C.wall);
  const arch = new THREE.Shape(); arch.moveTo(-0.55, 0); arch.lineTo(-0.55, 1.75); arch.absarc(0, 1.75, 0.55, Math.PI, 0, true); arch.lineTo(0.55, 0);
  B.geo('lit', new THREE.ShapeGeometry(arch, 20), M4(0.2, -0.1, -41.97), '#ffffff');
  for (const x of [-0.75, 1.15]) B.box('lit', x - 0.12, 0.1, -41.99, x + 0.12, 2.2, -41.95, '#ffffff', false);
  for (const x of [-0.35, 0.2, 0.75]) B.box('iron', x - 0.02, -0.1, -41.96, x + 0.02, 2.2, -41.94, C.iron, false);
  B.box('iron', -0.36, 1.68, -41.96, 0.76, 1.72, -41.94, C.iron, false);

  /* ----- terrain ----- */
  G.box('grass', -170, -0.6, 170, 170, -0.26, -170, '#ffffff', false);
  G.box('paver', -10, -0.5, 9.4, 10, -0.12, -42.2);
  G.box('grass', -46, -0.6, 9.4, -10, -0.16, -60, '#ffffff', false); G.box('grass', 10, -0.6, 9.4, 13.2, -0.16, -60); G.box('grass', -10, -0.6, -42.2, 10, -0.16, -60);
  G.box('asphalt', -170, -0.6, 10.9, 170, -0.2, 18.4, '#ffffff', false); G.box('asphalt', 13.2, -0.6, 10.9, 18.6, -0.2, -170, '#ffffff', false); G.box('paint', -46, -0.6, 9.4, 13.2, -0.13, 10.9, '#b9b5ad');
  G.box('grass', 18.6, -0.6, 10.9, 46, -0.16, -60, '#ffffff', false); G.box('grass', -46, -0.6, 18.4, 46, -0.16, 34, '#ffffff', false);
  for (let x = -44; x < 46; x += 3) G.box('paint', x, -0.2, 14.6, x + 1.4, -0.195, 14.72, '#e6e3da', false);
  // clôture : panneaux blancs, lames, portail noir coulissant ouvert
  const post = (x, w = 0.22) => G.box('paint', x, -0.12, 9.15, x + w, 1.65, 9.4, '#eeeeec');
  G.box('paint', -10, -0.12, 9.2, -7.3, 1.55, 9.32, '#f4f4f2'); post(-10); post(-8.7); post(-7.35);
  for (let i = 0; i < 6; i++) G.box('paint', -7 + i * 0.2, -0.12, 9.14, -6.9 + i * 0.2, 1.75, 9.36, '#8c8f91');
  G.box('paint', 5.2, -0.12, 9.2, 10, 1.55, 9.32, '#f4f4f2'); post(5.2); post(7.5); post(9.78);
  for (let i = 0; i < 6; i++) G.box('paint', 4 + i * 0.2, -0.12, 9.14, 4.1 + i * 0.2, 1.75, 9.36, '#8c8f91');
  const gx0 = -5.7, gx1 = -0.6; // vantail
  G.box('iron', gx0, 0, 9.0, gx1, 0.5, 9.06, C.iron); G.box('iron', gx0, 1.4, 9, gx1, 1.45, 9.06, C.iron); for (let x = gx0; x < gx1; x += 0.13) G.box('iron', x, 0.5, 9.015, x + 0.035, 1.55, 9.045, C.iron, false);
  G.box('metal', -5.7, -0.12, 9.01, 4, -0.105, 9.05, '#7d8083', false);
  G.box('paint', -10, -0.12, 9.3, -9.88, 1.7, 1.95, '#e4e4e1'); G.box('paint', 9.88, -0.12, 9.3, 10, 1.7, 1.95, '#e4e4e1');
  G.box('paint', -10, -0.12, 0, -9.99, 0, -42, '#e4e4e1', false);
  // guérite
  G.box('brick', -9.6, -0.12, 6.2, -7.5, 0.9, 8.4); G.box('paint', -9.6, 0.9, 6.2, -8.9, 2.4, 8.4, '#ecece9'); G.box('paint', -9.6, 0.9, 6.2, -7.5, 2.4, 6.35, '#ecece9'); G.box('glass', -8.9, 0.9, 6.35, -7.56, 2.3, 8.34, '#6f8790'); G.box('paint', -7.62, 0.9, 8.28, -7.5, 2.4, 8.4, '#ecece9'); G.box('paint', -8.9, 2.3, 6.2, -7.5, 2.4, 8.4, '#ecece9');
  G.geo('metal', new THREE.BoxGeometry(2.9, 0.09, 3), M4(-8.5, 2.66, 7.3, 0, 0, 0.16), '#8d9296');
  // véhicules
  car(G, 7.2, 7.4, Math.PI + 0.02, '#e9ebec'); car(G, 7.25, 5.2, Math.PI - 0.03, '#5b6065'); car(G, 7.2, 3.05, Math.PI + 0.02, '#b3121a'); car(G, -6.9, 3.1, 0.03, '#a5131a'); car(G, -13, 12.7, 0, '#1b93c4', -0.2); car(G, 21, 16.5, Math.PI, '#d6d2c6', -0.2);
  [['#b01820', -4.5], ['#1c1d20', -5.4], ['#e8e8e6', -6.3], ['#26508f', -7.25], ['#1c1d20', -11.2], ['#b9bcbe', -12.1], ['#b01820', -13], ['#1c1d20', -30.5], ['#d58a12', -31.4]].forEach(([c, z], i) => moto(G, -1.55 + rnd() * 0.1, z, Math.PI + 0.25 + rnd() * 0.12, c));
  // végétation
  [[11.4, 5.5, 5], [11.9, 0.6, 6.2], [11.3, -6, 4.6], [11.8, -13, 6.4], [11.4, -21, 5.2], [11.9, -29, 6.6], [11.4, -38, 5.4], [-19, 6, 6.4], [-27, 2, 7.5], [-14, -30, 7.4], [-18.5, -38, 6.2], [-25, -26, 7.8], [24, -4, 7.2], [29, -20, 8], [23, -33, 6.4], [-6, -48, 7], [5, -50, 8], [-24, 23, 7], [27, 23, 7.5]].forEach(([x, z, h]) => palm(G, x, z, h, (rnd() - 0.5) * 1.6));
  for (let i = 0; i < 34; i++) shrub(G, 10.6 + rnd() * 1.8, -0.2, 8.5 - i * 1.45, 1 + rnd() * 0.7);
  for (let i = 0; i < 16; i++) shrub(G, -10.6 - rnd() * 1.2, -0.2, 8 - i * 0.8, 1 + rnd() * 0.8);
  // voisins, volumes simples
  house(G, -17.5, -4.5, 9.5, 11, 3.6, '#e6ddc8'); house(G, -29, -11, 10, 10, 3.4, '#d9dcd6'); house(G, -17.5, -19.5, 9, 10, 3.4, '#dcd2c4'); house(G, 25.5, 3, 9.5, 9, 3.5, '#e3d9c6'); house(G, 27, -12, 9, 10, 3.3, '#d5dad9'); house(G, 25, -26, 9, 9, 3.5, '#e8dfcf');
  return { B, G };
}

/* ---------- la chambre détaillée, murs visibles seulement de l'intérieur ---------- */
export function room() {
  const B = new Batch(), h = 4, map = (u, y, v) => [u - W / 2, y, D / 2 - v], P = map;
  const b = (k, u0, h0, v0, u1, h1, v1, c, o = true) => B.box(k, ...P(u0, h0, v0), ...P(u1, h1, v1), c, o);
  // parois : gauche, droite, fond, avant, plafond
  const L = (k, v0, v1, a, z, u = 0, c = C.white) => B.quad(k, P(u, a, v0), [0, 0, -(v1 - v0)], [0, z - a, 0], c);
  const R = (k, v0, v1, a, z, u = W, c = C.white) => B.quad(k, P(u, a, v1), [0, 0, v1 - v0], [0, z - a, 0], c);
  const K = (k, u0, u1, a, z, v = D, c = C.white) => B.quad(k, P(u0, a, v), [u1 - u0, 0, 0], [0, z - a, 0], c);
  const F = (k, u0, u1, a, z, v = 0, c = C.white) => B.quad(k, P(u1, a, v), [-(u1 - u0), 0, 0], [0, z - a, 0], c);
  L('shell', 0, D, 0, h); R('shell', 0, D, 0, h);
  K('shell', 0, 1.6, 0, h); K('shell', 1.6, 3.4, 0, 1.1); K('shell', 3.4, W, 0, h); K('shell', 1.6, 3.4, 2.2, 2.95); K('shell', 1.6, 3.4, 3.55, h);
  F('shell', 0, 0.9, 0, h); F('shell', 1.75, 2.2, 0, h); F('shell', 3.05, W, 0, h); F('shell', 0.9, 1.75, 0, 0.85); F('shell', 0.9, 1.75, 2.15, 2.95); F('shell', 0.9, 1.75, 3.25, h); F('shell', 2.2, 3.05, 2.15, h);
  B.quad('shell', P(0, h, D), [W, 0, 0], [0, 0, D], C.white);
  // socle et sols
  b('paint', -0.14, -0.3, -0.14, W + 0.14, -0.02, D + 0.14, '#55585b'); b('plank', 0, -0.02, 0.6, W, 0, 3.5); b('marble', 0, -0.02, 0, W, 0, 0.6); b('marble', 1.5, -0.02, 3.5, W, 0, 4.6); b('hexa', 0, -0.02, 3.5, 1.5, 0, D); b('stone', 1.5, -0.02, 4.6, W, 0, D, '#a5a6a6');
  // menuiseries
  const frame = (u0, u1, a, z, v, n) => { b('iron', u0, a, v, u1, a + 0.05, v + 0.08, C.frame); b('iron', u0, z - 0.05, v, u1, z, v + 0.08, C.frame); for (let q = 0; q <= n; q++) { const u = u0 + ((u1 - u0 - 0.05) * q) / n; b('iron', u, a, v, u + 0.05, z, v + 0.08, C.frame); } };
  frame(0.9, 1.75, 0.85, 2.15, 0, 2); frame(0.9, 1.75, 2.95, 3.25, 0, 3); frame(1.6, 3.4, 2.95, 3.55, D - 0.08, 3);
  b('wood', 2.2, 0, 0.02, 3.05, 2.12, 0.07); b('metal', 2.3, 1, 0.07, 2.34, 1.16, 0.09, '#dddddd'); b('metal', 2.3, 1.06, 0.09, 2.44, 1.085, 0.11, '#dddddd');
  // porte de la buanderie, bois et vitre
  b('wood', 1.72, 0, 4.58, 2.0, 2.08, 4.62); b('wood', 2.3, 0, 4.58, 2.58, 2.08, 4.62); b('wood', 2.0, 0, 4.58, 2.3, 0.5, 4.62); b('wood', 2.0, 1.9, 4.58, 2.3, 2.08, 4.62); b('glass', 2.0, 0.5, 4.59, 2.3, 1.9, 4.61, '#8ea3a3'); b('metal', 1.78, 1.02, 4.54, 1.92, 1.05, 4.58, '#dddddd');
  furnish(B, map, true);
  // habillage de la salle d'eau : marbre et bandeau noir
  const wc = (a, z, k, c) => { L(k, 3.58, D, a, z, 0.005, c); K(k, 0.005, 1.44, a, z, D - 0.005, c); R(k, 4.4, D, a, z, 1.435, c); F(k, 0, 1.44, a, z, 3.585, c); };
  wc(0, 1.05, 'shellMarble', '#ffffff'); wc(1.05, 1.32, 'shell', '#101113'); wc(1.32, 2.2, 'shellMarble', '#ffffff');
  b('oak', 0.01, 1.36, 3.66, 0.04, 2.02, 4.24); b('metal', 0.04, 1.4, 3.7, 0.045, 1.98, 4.2, '#eef3f5'); b('iron', 0.1, 0.88, 3.93, 0.13, 1.1, 3.96, C.iron); b('iron', 0.1, 1.08, 3.93, 0.28, 1.1, 3.96, C.iron);
  B.geo('gloss', cyl(0.19, 0.3, 24, 0.22), M4(...P(0.5, 0.26, 4.95)), '#ffffff'); b('iron', 1.38, 1.1, 5.1, 1.41, 2, 5.13, C.iron); B.geo('iron', cyl(0.13, 0.02, 20), M4(...P(1.2, 1.98, 5.11)), C.iron); b('iron', 1.18, 1.99, 5.1, 1.4, 2.01, 5.12, C.iron);
  // porte de la salle d'eau, ouverte
  b('gloss', 0.74, 0.01, 3.66, 1.42, 1.98, 3.7, '#f0f0ee'); b('glass', 0.86, 1.05, 3.655, 1.3, 1.85, 3.705, '#9fb0b3');
  // mur rampant le long de l'escalier
  const s = new THREE.Shape(); s.moveTo(0.3, 0); s.lineTo(0.3, 0.75); s.lineTo(3.2, 3.02); s.lineTo(3.45, 3.02); s.lineTo(3.45, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  B.geo('paint', g, new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(...P(0.86, 0, 0)), C.white);
  for (let i = 0; i < 10; i++) B.occ.push(...(() => { const a = P(0.86, 0, 0.3 + i * 0.3), c = P(0.94, 0.75 + i * 0.235, 0.6 + i * 0.3); return [[Math.min(a[0], c[0]), 0, Math.min(a[2], c[2]), Math.max(a[0], c[0]), c[1], Math.max(a[2], c[2])]]; })());
  // garde-corps de la mezzanine
  b('oak', 0.95, 3.0, 3.0, 3.5, 3.06, 3.07, '#ffdf9a'); b('oak', 0.95, 2.4, 3.01, 3.5, 2.45, 3.06, '#ffdf9a'); for (let u = 1.05; u < 3.5; u += 0.15) b('oak', u, 2.3, 3.015, u + 0.035, 3.0, 3.05, '#ffdf9a');
  // rangements hauts de la mezzanine
  const cube = (u0, v0, u1, v1, n, ax) => { b('oak', u0, 3.3, v0, u1, 3.33, v1, '#ffe2a6'); b('oak', u0, 3.78, v0, u1, 3.81, v1, '#ffe2a6'); for (let q = 0; q <= n; q++) { const t = q / n; if (ax) { const u = u0 + (u1 - u0 - 0.03) * t; b('oak', u, 3.3, v0, u + 0.03, 3.81, v1, '#ffe2a6'); } else { const v = v0 + (v1 - v0 - 0.03) * t; b('oak', u0, 3.3, v, u1, 3.81, v + 0.03, '#ffe2a6'); } } };
  cube(0.95, 5.2, 3.5, 5.48, 6, true); cube(3.2, 3.1, 3.48, 5.2, 5, false); b('oak', 3.2, 3.55, 3.1, 3.48, 3.57, 5.2, '#ffe2a6');
  b('iron', 0.46, 2.4, 4.905, 0.475, 3.9, 4.92, '#a9a8a4'); for (const y of [2.62, 2.92]) b('iron', 0.58, y, 4.9, 0.82, y + 0.02, 4.92, C.iron);
  // oreillers et couette
  const pil = new RoundedBoxGeometry(2, 2, 2, 6, 0.75), pillow = (u, y, v, a, bb, c, col, ry = 0, rz = 0) => B.geo('fabric', pil, M4(...P(u, y, v), 0, ry, rz, a, bb, c), col);
  pillow(3.2, 2.86, 4.36, 0.13, 0.19, 0.27, '#f7f6f3', 0, -0.35); pillow(3.2, 2.86, 4.98, 0.13, 0.19, 0.27, '#f7f6f3', 0, -0.35); pillow(3.02, 2.84, 4.67, 0.1, 0.17, 0.2, '#27282b', 0, -0.4);
  // coussins, tapis de motifs
  pillow(1.32, 0.68, 1.28, 0.07, 0.19, 0.2, '#d9b7c3', 0.15, 0.3); pillow(1.32, 0.68, 1.7, 0.07, 0.19, 0.2, '#4c1552', 0, 0.3); pillow(1.32, 0.68, 2.4, 0.07, 0.19, 0.2, '#e4e3ea', -0.15, 0.3);
  for (const v of [1.05, 1.865]) B.geo('fabric', new RoundedBoxGeometry(0.56, 0.13, 0.785, 4, 0.045), M4(...P(1.51, 0.45, v + 0.39)), '#85858a');
  // réfrigérateur : joint et poignées ; façades de cuisine
  b('iron', 0.955, 1.02, 2.945, 1.485, 1.035, 3.0, '#777b7e'); b('metal', 1.42, 1.1, 2.92, 1.44, 1.5, 2.95, '#aaaaaa'); b('metal', 1.42, 0.55, 2.92, 1.44, 0.95, 2.95, '#aaaaaa');
  for (const v of [3.15, 3.6, 4.05]) b('iron', 2.914, 0.1, v, 2.922, 0.84, v + 0.012, '#6e5a42'); b('iron', 2.914, 0.46, 3.6, 2.922, 0.472, 4.5, '#6e5a42');
  b('iron', 3.38, 0.9, 3.06, 3.41, 1.18, 3.09, C.iron); b('iron', 3.2, 1.16, 3.06, 3.41, 1.18, 3.09, C.iron);
  for (const [u, v] of [[3.1, 3.72], [3.28, 3.72], [3.1, 4.02], [3.28, 4.02]]) B.geo('iron', cyl(0.07, 0.012, 20), M4(...P(u, 0.92, v)), '#3a3c40');
  b('pale', 3.18, 1.52, 2.7, 3.48, 2.06, 3.5); b('gloss', 3.16, 1.52, 3.5, 3.48, 1.98, 4.5, '#3f4347'); b('metal', 3.15, 1.52, 3.5, 3.17, 1.58, 4.5, '#c9cccf');
  R('shellMarble', 2.68, 4.56, 0.9, 1.52, W - 0.005, '#ffffff');
  // meuble télé, étagère et livres
  for (const v of [1.12, 2.34]) for (const u of [3.12, 3.42]) b('pale', u, 0, v, u + 0.04, 0.16, v + 0.04); b('gloss', 3.075, 0.22, 1.72, 3.085, 0.42, 2.38, '#f1f0ec'); b('iron', 3.24, 0.5, 1.6, 3.4, 0.52, 1.9, C.iron); b('iron', 3.31, 0.5, 1.73, 3.33, 0.62, 1.77, C.iron);
  const sh = (v0, v1, y0, y1) => { b('pale', 3.26, y0, v0, 3.49, y0 + 0.02, v1); b('pale', 3.26, y1 - 0.02, v0, 3.49, y1, v1); b('pale', 3.26, y0, v0, 3.49, y1, v0 + 0.02); b('pale', 3.26, y0, v1 - 0.02, 3.49, y1, v1); };
  sh(1.75, 2.2, 1.4, 1.68); sh(1.75, 2.2, 1.68, 1.9); sh(1.35, 1.77, 1.4, 1.68); sh(1.35, 1.77, 1.68, 2.2); sh(1.0, 1.37, 1.4, 1.75);
  for (let i = 0; i < 9; i++) b('fabric', 3.32, 1.42, 1.8 + i * 0.036, 3.46, 1.56 + rnd() * 0.08, 1.828 + i * 0.036, ['#7b1b1f', '#c9a21d', '#1f3d7a', '#2f6a3c', '#d8d4ca'][i % 5]);
  B.geo('gloss', new THREE.SphereGeometry(0.07, 16, 12), M4(...P(3.38, 1.77, 1.9), 0, 0, 0, 1, 1.2, 1), '#3b7d2b'); B.geo('gloss', new THREE.SphereGeometry(0.07, 16, 12), M4(...P(3.38, 1.85, 1.55), 0, 0, 0, 1, 2, 1), '#4b1d14'); shrub(B, ...P(3.38, 2.2, 1.55), 0.32); B.geo('gloss', cyl(0.05, 0.1), M4(...P(3.38, 1.95, 2)), '#ffffff'); shrub(B, ...P(3.38, 1.98, 2), 0.26);
  // tableaux au-dessus de l'escalier
  for (const [i, v, y] of [[0, 0.95, 2.35], [1, 1.75, 2.55]]) { b('iron', 0.005, y - 0.03, v - 0.03, 0.025, y + 0.83, v + 0.63, C.iron); B.quad('art' + i, P(0.03, y, v), [0, 0, -0.6], [0, 0.8, 0]); }
  // buanderie : hublot, séchoir accordéon
  const at = (u, y, v) => M4(...P(u, y, v), 0, 0, Math.PI / 2); B.geo('metal', cyl(0.21, 0.03, 32), at(2.835, 0.42, 5.09), '#2a2d30'); B.geo('glass', cyl(0.155, 0.05, 32), at(2.832, 0.42, 5.09), '#7f8d96'); b('iron', 2.83, 0.73, 4.88, 2.84, 0.8, 5.08, '#24272a'); b('metal', 2.83, 0.72, 5.16, 2.84, 0.8, 5.3, '#b9bdc0');
  for (let i = 0; i < 5; i++) { const v = 4.72 + i * 0.13; b('gloss', 1.7, 1.86, v, 3.3, 1.875, v + 0.015, '#fafafa'); } for (const u of [1.75, 3.2]) for (let i = 0; i < 4; i++) for (const q of [-1, 1]) B.geo('gloss', new THREE.BoxGeometry(0.02, 0.02, 0.2), M4(...P(u, 1.95, 4.8 + i * 0.13), q * 0.8), '#fafafa');
  // plafonniers
  for (const [u, y, v] of [[1.9, h, 1.6], [2.2, 2.2, 3.8], [0.8, 2.2, 4.5]]) b('lamp', u - 0.13, y - 0.03, v - 0.13, u + 0.13, y - 0.003, v + 0.13, '#ffffff', false);
  return B;
}
