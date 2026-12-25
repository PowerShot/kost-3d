// Version économique pour Pekanbaru : chambres de 3 × 4 m avec salle d'eau, 2 niveaux, une aile (28) ou deux (56).
// Même repère que build.js. Sol des chambres surélevé de 42 cm au-dessus de la cour (pluies fortes).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Batch, M4, rnd } from './kit.js';
import { cyl, shrub, palm, moto, house } from './build.js';

export const E = { H: 3.1, W: 3, D: 4, N: 14, Y0: 0.3, floors: 2 };
const { H, W, D, N, Y0 } = E, LEN = N * W, IN = 4.5, OUT = IN + D, GA = 3.1, h = H - 0.15;
const C = { wall: '#ece5d6', base: '#6d6a64', trim: '#fbf8f0', door: '#1f6b57', dark: '#23292a', yellow: '#eab02c', roof: '#d9dcda' };

/* ---------- mobilier : u = largeur, y = hauteur, v = profondeur depuis la coursive ---------- */
function furnish(B, map, full) {
  const b = (k, u0, y0, v0, u1, y1, v1, c, o = full) => B.box(k, ...map(u0, y0, v0), ...map(u1, y1, v1), c, o);
  const soft = (u0, y0, v0, u1, y1, v1, c, r = 0.05) => {
    if (!full) return b('fabric', u0, y0, v0, u1, y1, v1, c);
    B.geo('fabric', new RoundedBoxGeometry(u1 - u0, y1 - y0, v1 - v0, 4, r), M4(...map((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2)), c);
  };
  // lit d'une personne, rangement dessous
  b('pale', 0.08, 0.05, 0.34, 1.06, 0.34, 2.38); soft(0.1, 0.32, 0.36, 1.04, 0.52, 2.36, '#f4f1ea');
  soft(0.07, 0.36, 0.34, 1.07, 0.57, 1.72, '#2f7d8c', 0.08); soft(0.24, 0.5, 1.92, 0.9, 0.64, 2.3, '#fbfaf6', 0.06);
  // armoire, bureau, chaise
  b('pale', 2.42, 0.06, 1.12, 2.92, 2.05, 2.02); b('pale', 2.42, 2.05, 1.12, 2.92, 2.08, 2.02, '#a98f6a');
  b('pale', 2.4, 0.7, 2.42, 2.92, 0.74, 3.62); b('pale', 2.44, 0, 2.44, 2.9, 0.7, 2.48); b('pale', 2.44, 0, 3.56, 2.9, 0.7, 3.6);
  b('gloss', 1.94, 0.42, 2.82, 2.32, 0.46, 3.2, C.yellow); b('gloss', 1.94, 0.6, 2.82, 1.97, 0.86, 3.2, C.yellow);
  for (const [u, v] of [[1.96, 2.84], [2.28, 2.84], [1.96, 3.16], [2.28, 3.16]]) b('iron', u, 0, v, u + 0.02, 0.42, v + 0.02, C.dark, false);
  // salle d'eau 1,25 × 1,5 m
  b('paint', 0, 0, 2.5, 1.3, 2.3, 2.58, C.trim); b('paint', 1.22, 0, 2.5, 1.3, 2.3, 2.78, C.trim); b('paint', 1.22, 0, 3.44, 1.3, 2.3, D, C.trim); b('paint', 1.22, 2.02, 2.7, 1.3, 2.3, 3.5, C.trim);
  b('gloss', 0.42, 0, 3.4, 0.78, 0.4, 3.82, '#ffffff'); b('gloss', 0.4, 0.38, 3.76, 0.8, 0.78, 3.95, '#ffffff');
  b('gloss', 0.04, 0.72, 2.64, 0.4, 0.86, 3.0, '#ffffff');
}

/* ---------- les deux ailes ; chaque moitié est un lot à part pour montrer 28 ou 56 chambres ---------- */
export function eco() {
  const wings = [], yards = [];
  for (const s of [-1, 1]) {
    const B = new Batch(), G = new Batch();
    const X = (k, x0, y0, z0, x1, y1, z1, c, o) => B.box(k, s * x0, y0, z0, s * x1, y1, z1, c, o), Y = (k, x0, y0, z0, x1, y1, z1, c, o) => G.box(k, s * x0, y0, z0, s * x1, y1, z1, c, o);
    const rail = (z0, z1, y) => { X('iron', GA + 0.03, y + 1, z0, GA + 0.09, y + 1.05, z1, C.dark, false); X('iron', GA + 0.04, y + 0.08, z0, GA + 0.08, y + 0.11, z1, C.dark, false); const n = Math.round(Math.abs(z1 - z0) / 0.14); for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; X('iron', GA + 0.05, y, z - 0.008, GA + 0.07, y + 1, z + 0.008, C.dark, false); } };
    X('paint', GA, -0.12, 0.05, OUT + 0.05, Y0 - 0.03, -LEN - 0.05, C.base);
    for (let f = 0; f < 2; f++) {
      const y = Y0 + f * H, top = y + h;
      X('tile', IN, y - 0.03, 0, OUT, y, -LEN); X('paver', GA, y - 0.03, 0, IN, y, -LEN, '#e8e2d6');
      if (f) { X('paint', GA, y - 0.15, 0, OUT, y - 0.03, -LEN, C.trim); X('paint', GA - 0.03, y - 0.3, 0.02, GA + 0.12, y, -LEN - 0.02, C.yellow); rail(0, -20, y); rail(-21.2, -LEN, y); }
      for (let i = 0; i <= N; i += 2) { const z = -i * W + (i ? (i === N ? 0.07 : 0) : -0.07); X('paint', GA, y, z - 0.07, GA + 0.14, top + (f ? 0.1 : 0), z + 0.07, C.trim); }
      for (let i = 0; i < N; i++) {
        const map = s > 0 ? (u, q, v) => [IN + v, y + q, -(i + 1) * W + u] : (u, q, v) => [-IN - v, y + q, -i * W - u];
        const r = (k, u0, y0, v0, u1, y1, v1, c, o) => B.box(k, ...map(u0, y0, v0), ...map(u1, y1, v1), c, o), t = 0.12;
        // mur côté coursive : jalousies, claustras au-dessus, porte
        r('paint', 0, 0, 0, 0.4, h, t, C.wall); r('paint', 1.6, 0, 0, 2, h, t, C.wall); r('paint', 2.85, 0, 0, W, h, t, C.wall);
        r('paint', 0.4, 0, 0, 1.6, 0.95, t, C.wall); r('paint', 0.4, 2.1, 0, 1.6, 2.2, t, C.wall); r('paint', 0.4, 2.55, 0, 2.85, h, t, C.wall); r('paint', 2, 2.1, 0, 2.85, 2.2, t, C.wall);
        r('roster', 0.4, 2.2, 0.03, 1.6, 2.55, 0.08, '#ffffff', false); r('roster', 2, 2.2, 0.03, 2.85, 2.55, 0.08, '#ffffff', false);
        const lit = rnd() > 0.35;
        const louvre = (u0, u1, v) => { for (let q = 0; q < 8; q++) r(lit ? 'lit' : 'glass', u0 + 0.04, 1 + q * 0.135, v, u1 - 0.04, 1.1 + q * 0.135, v + 0.035, lit ? '#cfd8d6' : '#8fa5a6', false); for (const u of [u0, (u0 + u1) / 2 - 0.02, u1 - 0.04]) r('iron', u, 0.95, v - 0.03, u + 0.04, 2.1, v + 0.06, C.trim, false); };
        louvre(0.4, 1.6, 0.05); r('gloss', 0.36, 0.9, -0.05, 1.64, 0.95, t, C.trim, false);
        r('gloss', 2.04, 0, 0.03, 2.81, 2.08, 0.08, C.door); r('gloss', 2, 0, -0.01, 2.05, 2.1, 0.13, C.trim); r('gloss', 2.8, 0, -0.01, 2.85, 2.1, 0.13, C.trim); r('metal', 2.12, 1, -0.02, 2.26, 1.03, 0.03, '#d8d8d8', false);
        const l = map(1.5, h - 0.02, -0.7); B.geo('lamp', cyl(0.07, 0.03, 12), M4(...l));
        // refends, mur arrière percé : fenêtre + aération de la salle d'eau
        r('paint', W - 0.05, 0, t, W, h, D, C.trim); r('paint', 0, 0, t, 0.05, h, D, C.trim);
        const w = D - t; r('paint', 0, 0, w, 0.35, h, D, C.wall); r('paint', 0.35, 0, w, 0.95, 1.8, D, C.wall); r('paint', 0.35, 2.2, w, 0.95, h, D, C.wall); r('paint', 0.95, 0, w, 1.5, h, D, C.wall); r('paint', 1.5, 0, w, 2.7, 0.95, D, C.wall); r('paint', 1.5, 2.1, w, 2.7, 2.2, D, C.wall); r('paint', 1.5, 2.55, w, 2.7, h, D, C.wall); r('paint', 2.7, 0, w, W, h, D, C.wall);
        r('roster', 0.35, 1.8, w + 0.03, 0.95, 2.2, w + 0.08, '#ffffff', false); r('roster', 1.5, 2.2, w + 0.03, 2.7, 2.55, w + 0.08, '#ffffff', false); louvre(1.5, 2.7, D - 0.08);
        furnish(B, map, false);
      }
    }
    // pignons, plafond, toit clair à deux pans avec large débord
    const eave = Y0 + 2 * H, mid = (GA + OUT) / 2, half = (OUT - GA) / 2 + 0.75, rise = 1.25, L = Math.hypot(half, rise), a = Math.atan2(rise, half);
    X('paint', GA, eave - 0.12, 0, OUT, eave - 0.04, -LEN, C.trim);
    for (const z of [0, -LEN]) {
      const d = z ? -0.1 : 0.1; X('paint', IN, Y0, z, OUT, eave - 0.1, z + d, z ? C.wall : C.yellow);
      const tri = new THREE.Shape(); tri.moveTo(-half + 0.7, 0); tri.lineTo(half - 0.7, 0); tri.lineTo(0, rise * 0.94); tri.closePath();
      B.geo('paint', new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), M4(s * mid, eave - 0.05, z ? z - 0.1 : 0), C.wall);
      B.box('roster', s * mid - 0.4, eave + 0.2, z ? z - 0.13 : 0.11, s * mid + 0.4, eave + 0.6, z ? z - 0.12 : 0.13, '#ffffff', false);
      // selembayung : bois croisés au faîte, signe des maisons malaises de Riau
      for (const q of [-1, 1]) B.geo('wood', new THREE.BoxGeometry(0.1, 1.25, 0.06), M4(s * mid + q * 0.2, eave + rise + 0.32, z ? z - 0.72 : 0.72, 0, 0, -q * 0.6), '#d8a070');
    }
    for (const q of [-1, 1]) {
      const cx = s * mid + (q * half) / 2, cy = eave + rise / 2 + 0.03;
      B.geo('paint', new THREE.BoxGeometry(L, 0.06, LEN + 1.4), M4(cx, cy, -LEN / 2, 0, 0, -q * a), C.roof);
      for (let i = 0; i <= 86; i++) B.geo('paint', new THREE.BoxGeometry(L, 0.035, 0.05), M4(cx + q * Math.sin(a) * 0.04, cy + 0.045, 0.6 - i * 0.503, 0, 0, -q * a), '#eef0ee');
      B.occ.push([Math.min(s * mid, s * mid + q * half), eave + 0.3, -LEN - 0.7, Math.max(s * mid, s * mid + q * half), eave + 0.75, 0.7]);
    }
    B.geo('paint', new THREE.BoxGeometry(0.4, 0.05, LEN + 1.4), M4(s * mid, eave + rise + 0.05, -LEN / 2), '#c9cdcb');
    // un escalier au milieu de l'aile : jamais plus de 22 m à parcourir
    const n = 17, zb = -15.4, run = 4.6, x0 = 1.95, x1 = GA;
    for (let i = 0; i < n; i++) { const za = zb - (run * i) / n, z2 = zb - (run * (i + 1)) / n, y2 = -0.12 + ((i + 1) * (Y0 + H + 0.12)) / n; X('paint', x0, Math.max(-0.12, y2 - 0.3), za, x1, y2, z2, i % 2 ? '#c9c3b6' : '#d4cec1'); X('iron', x0 + 0.03, y2, (za + z2) / 2 - 0.01, x0 + 0.05, y2 + 0.92, (za + z2) / 2 + 0.01, C.dark, false); }
    const sl = Y0 + H + 0.12; B.geo('iron', new THREE.BoxGeometry(0.05, 0.05, Math.hypot(run, sl)), M4(s * (x0 + 0.04), -0.12 + sl / 2 + 1.02, zb - run / 2, Math.atan2(sl, run), 0, 0), C.dark);
    X('paint', x0, Y0 + H - 0.15, -20, GA, Y0 + H, -21.2, '#d4cec1'); X('iron', x0, Y0 + H + 1, -20, x0 + 0.05, Y0 + H + 1.05, -21.2, C.dark, false); X('iron', x0, Y0 + H + 1, -21.17, GA, Y0 + H + 1.05, -21.2, C.dark, false);
    for (let i = 0; i <= 8; i++) { X('iron', x0 + 0.02, Y0 + H, -20 - i * 0.148, x0 + 0.04, Y0 + H + 1, -20.016 - i * 0.148, C.dark, false); X('iron', x0 + i * 0.14, Y0 + H, -21.18, x0 + 0.016 + i * 0.14, Y0 + H + 1, -21.2, C.dark, false); }
    X('paint', x0 + 0.1, -0.12, -20.9, x0 + 0.24, Y0 + H - 0.15, -21.04, C.trim); for (const z of [-0.4, -14.6, -22.4, -36]) X('paver', GA - 0.45, -0.12, z, GA, 0.09, z - 1.4, '#e8e2d6');
    // cuisine commune ouverte, au fond de la cour, et réservoir d'eau au-dessus
    X('tile', 0.25, -0.12, -36.9, 2.85, 0.02, -41.8); for (const x of [0.3, 2.7]) for (const z of [-37, -41.6]) X('iron', x, 0.02, z, x + 0.09, 2.75, z - 0.09, C.dark);
    X('paint', 0.08, 2.75, -36.5, 2.95, 2.83, -41.95, C.roof);
    X('paint', 0.3, 0.02, -38, 0.88, 0.84, -41.5, C.trim); X('gloss', 0.28, 0.84, -37.96, 0.92, 0.88, -41.54, '#3e4446'); X('paint', 0.25, 0.88, -38, 0.3, 1.5, -41.5, C.yellow);
    for (const z of [-38.5, -40.9]) X('metal', 0.4, 0.885, z, 0.78, 0.9, z - 0.55, '#c8ccce', false); for (const z of [-39.45, -40.1]) { X('gloss', 0.4, 0.88, z, 0.8, 0.95, z - 0.55, '#17191a'); for (const q of [0.15, 0.4]) B.geo('iron', cyl(0.08, 0.03, 14), M4(s * 0.6, 0.965, z - q), '#4a4d50'); }
    X('pale', 1.75, 0.72, -38.2, 2.4, 0.77, -40.2); for (const z of [-38.3, -40.1]) X('iron', 2.05, 0.02, z, 2.1, 0.72, z - 0.05, C.dark); X('pale', 1.4, 0.44, -38.2, 1.62, 0.48, -40.2); X('iron', 1.5, 0.02, -38.4, 1.53, 0.44, -40, C.dark); X('lamp', 1.4, 2.71, -39, 1.6, 2.745, -39.6, '#ffffff', false);
    for (const x of [0.9, 2.1]) for (const z of [-39.9, -41.3]) X('iron', x, 2.83, z, x + 0.08, 3.6, z - 0.08, C.dark); X('iron', 0.8, 3.6, -39.8, 2.3, 3.68, -41.5, C.dark); B.geo('gloss', cyl(0.62, 1.3, 28), M4(s * 1.55, 4.33, -40.65), '#e2701c'); B.geo('gloss', cyl(0.62, 0.2, 28, 0.25), M4(s * 1.55, 5.08, -40.65), '#e2701c');

    /* ----- parcelle ----- */
    Y('paver', 0, -0.5, 8, 10, -0.12, -42.2); Y('paint', 8.62, -0.12, 0, 9.88, -0.1, -42, '#a9a296', false); // passage arrière : air, lumière, linge
    Y('paint', 9.88, -0.12, 8, 10, 1.95, -42.2, '#ddd5c4'); Y('paint', 0, -0.12, -42.08, 10, 1.95, -42.2, '#ddd5c4');
    Y('paint', 3.9, -0.12, 7.88, 10, 1.35, 8, '#ddd5c4'); Y('paint', 0, -0.12, 7.8, 0.28, 1.75, 8.05, C.yellow); Y('paint', 3.75, -0.12, 7.8, 4.03, 1.75, 8.05, C.yellow);
    for (let x = 4.1; x < 7.4; x += 0.14) Y('iron', x, 0.05, 7.72, x + 0.03, 1.5, 7.75, C.dark, false); for (const y of [0.05, 0.75, 1.47]) Y('iron', 4.1, y, 7.71, 7.4, y + 0.05, 7.76, C.dark, false);
    // abri motos : une place par chambre (22 ici, le reste dans la cour)
    Y('paint', 3.95, 2.35, 7.5, 9.86, 2.42, 0.85, C.roof); for (const x of [4.05, 6.9, 9.7]) for (const z of [1, 7.3]) Y('iron', x, -0.12, z, x + 0.07, 2.35, z + 0.07, C.dark);
    const cols = ['#b01820', '#1c1d20', '#e8e8e6', '#26508f', '#b9bcbe', '#1c1d20', '#d58a12'];
    for (let i = 0; i < 11; i++) { if (rnd() > 0.18) moto(G, s * 8.85, 1.25 + i * 0.57, s > 0 ? 0 : Math.PI, cols[(i * 3 + 1) % 7]); if (rnd() > 0.3) moto(G, s * 5.05, 1.25 + i * 0.57, s > 0 ? Math.PI : 0, cols[(i * 5) % 7]); }
    // linge à l'arrière, plantes de la cour
    for (let i = 0; i < 7; i++) { const z = -3 - i * 5.8; for (const x of [9.05, 9.4]) Y('iron', x, 1.9, z, x + 0.012, 1.912, z - 3.4, '#d9d9d6', false); for (let k = 0; k < 5; k++) if (rnd() > 0.35) Y('fabric', 9.045 + (k % 2) * 0.35, 1.15 + rnd() * 0.25, z - 0.2 - k * 0.62, 9.06 + (k % 2) * 0.35, 1.9, z - 0.66 - k * 0.62, ['#f3f0e8', '#3f7fa6', '#c94f3d', '#e6bd4a', '#4d5a63'][(i + k * 2) % 5], false); }
    for (let z = -2.4; z > -36; z -= 1.1) if (z > -14.4 || z < -23.9) shrub(G, s * (0.34 + rnd() * 0.1), -0.14, z, 0.62 + rnd() * 0.35);
    wings.push(B); yards.push(G);
  }
  /* ----- alentours, et mur + terrain nu quand il n'y a qu'une aile ----- */
  const Z = new Batch(), one = new Batch();
  Z.box('grass', -170, -0.6, 170, 170, -0.26, -170, '#ffffff', false); Z.box('grass', -46, -0.6, 8, -10, -0.16, -60, '#ffffff', false); Z.box('grass', 10, -0.6, 8, 13.2, -0.16, -60); Z.box('grass', -10, -0.6, -42.2, 10, -0.16, -60);
  Z.box('asphalt', -170, -0.6, 10.9, 170, -0.2, 18.4, '#ffffff', false); Z.box('asphalt', 13.2, -0.6, 10.9, 18.6, -0.2, -170, '#ffffff', false); Z.box('paint', -46, -0.6, 8, 13.2, -0.13, 10.9, '#b9b5ad');
  Z.box('grass', 18.6, -0.6, 10.9, 46, -0.16, -60, '#ffffff', false); for (let x = -44; x < 46; x += 3) Z.box('paint', x, -0.2, 14.6, x + 1.4, -0.195, 14.72, '#e6e3da', false);
  [[11.6, 4, 5.4], [11.8, -9, 6.4], [11.5, -22, 5.6], [11.9, -34, 6.8], [-19, 6, 6.4], [-27, 2, 7.5], [-14, -30, 7.4], [-25, -26, 7.8], [24, -4, 7.2], [29, -20, 8], [-6, -48, 7], [5, -50, 8], [-24, 23, 7], [27, 23, 7.5]].forEach(([x, z, q]) => palm(Z, x, z, q, (rnd() - 0.5) * 1.6));
  for (let i = 0; i < 26; i++) shrub(Z, 10.7 + rnd() * 1.6, -0.2, 7 - i * 1.9, 0.9 + rnd() * 0.7);
  house(Z, -17.5, -4.5, 9.5, 11, 3.6, '#e6ddc8'); house(Z, -29, -11, 10, 10, 3.4, '#d9dcd6'); house(Z, -17.5, -19.5, 9, 10, 3.4, '#dcd2c4'); house(Z, 25.5, 3, 9.5, 9, 3.5, '#e3d9c6'); house(Z, 27, -12, 9, 10, 3.3, '#d5dad9'); house(Z, 25, -26, 9, 9, 3.5, '#e8dfcf');
  one.box('paint', 0, -0.12, 8, 0.12, 1.95, -42.2, '#ddd5c4'); one.box('grass', 0.12, -0.6, 8, 10, -0.16, -42.2);
  for (let i = 0; i < 16; i++) shrub(one, 1 + rnd() * 8.5, -0.2, 6 - rnd() * 46, 0.6 + rnd() * 0.8);
  return { wings, yards, Z, one };
}

/* ---------- la chambre détaillée ---------- */
export function ecoRoom() {
  const B = new Batch(), P = (u, y, v) => [u - W / 2, y, D / 2 - v], q = 2.95;
  const b = (k, u0, y0, v0, u1, y1, v1, c, o = true) => B.box(k, ...P(u0, y0, v0), ...P(u1, y1, v1), c, o);
  const L = (k, v0, v1, a, z, u = 0, c = C.trim) => B.quad(k, P(u, a, v0), [0, 0, -(v1 - v0)], [0, z - a, 0], c), Rr = (k, v0, v1, a, z, u = W, c = C.trim) => B.quad(k, P(u, a, v1), [0, 0, v1 - v0], [0, z - a, 0], c);
  const K = (k, u0, u1, a, z, v = D, c = C.trim) => B.quad(k, P(u0, a, v), [u1 - u0, 0, 0], [0, z - a, 0], c), F = (k, u0, u1, a, z, v = 0, c = C.trim) => B.quad(k, P(u1, a, v), [-(u1 - u0), 0, 0], [0, z - a, 0], c);
  L('shell', 0, D, 0, q); Rr('shell', 0, D, 0, q); B.quad('shell', P(0, q, D), [W, 0, 0], [0, 0, D], C.trim);
  K('shell', 0, 0.35, 0, q); K('shell', 0.35, 0.95, 0, 1.8); K('shell', 0.35, 0.95, 2.2, q); K('shell', 0.95, 1.5, 0, q); K('shell', 1.5, 2.7, 0, 0.95); K('shell', 1.5, 2.7, 2.1, 2.2); K('shell', 1.5, 2.7, 2.55, q); K('shell', 2.7, W, 0, q);
  F('shell', 0, 0.4, 0, q); F('shell', 1.6, 2, 0, q); F('shell', 2.85, W, 0, q); F('shell', 0.4, 1.6, 0, 0.95); F('shell', 0.4, 1.6, 2.1, 2.2); F('shell', 0.4, 2.85, 2.55, q); F('shell', 2, 2.85, 2.1, 2.2);
  b('paint', -0.12, -0.3, -0.12, W + 0.12, -0.02, D + 0.12, C.base); b('tile', 0, -0.02, 0, W, 0, D);
  b('roster', 0.4, 2.2, 0.03, 1.6, 2.55, 0.06, '#ffffff', false); b('roster', 2, 2.2, 0.03, 2.85, 2.55, 0.06, '#ffffff', false); b('roster', 0.35, 1.8, D - 0.06, 0.95, 2.2, D - 0.03, '#ffffff', false); b('roster', 1.5, 2.2, D - 0.06, 2.7, 2.55, D - 0.03, '#ffffff', false);
  // jalousies en verre, inclinées
  for (const [u0, u1, v] of [[0.4, 1.6, 0.05], [1.5, 2.7, D - 0.05]]) { for (let i = 0; i < 8; i++) for (const k of [0, 1]) { const w = (u1 - u0) / 2 - 0.06; B.geo('glass', new THREE.BoxGeometry(w, 0.13, 0.008), M4(...P(u0 + 0.05 + w / 2 + k * (w + 0.03), 1.03 + i * 0.135, v), 0.75), '#b7cccb'); } for (const u of [u0, (u0 + u1) / 2 - 0.02, u1 - 0.04]) b('iron', u, 0.95, v - 0.04, u + 0.04, 2.1, v + 0.04, C.trim); b('gloss', u0 - 0.04, 0.92, v - 0.05, u1 + 0.04, 0.95, v + 0.05, C.trim); }
  b('gloss', 2.04, 0, 0.02, 2.81, 2.08, 0.07, C.door); b('gloss', 2, 0, 0, 2.05, 2.12, 0.09, '#fffdf6'); b('gloss', 2.8, 0, 0, 2.85, 2.12, 0.09, '#fffdf6'); b('metal', 2.12, 1, 0.07, 2.27, 1.03, 0.12, '#d8d8d8');
  furnish(B, P, true);
  // soubassement lavable, carrelage de la salle d'eau
  Rr('shell', 0.12, D, 0, 0.12, W - 0.004, '#8b8375'); L('shell', 0.12, 2.5, 0, 0.12, 0.004, '#8b8375');
  const wc = (a, z, c) => { L('shell', 2.58, D, a, z, 0.004, c); K('shell', 0.004, 1.22, a, z, D - 0.004, c); Rr('shell', 2.58, 2.78, a, z, 1.217, c); Rr('shell', 3.44, D, a, z, 1.217, c); F('shell', 0, 1.22, a, z, 2.584, c); }; wc(0, 1.6, '#a9cdc6'); wc(1.6, 1.65, C.yellow);
  b('hexa', 0.004, 0, 2.58, 1.22, 0.006, D - 0.004); b('paint', 1.22, 0, 2.78, 1.3, 0.05, 3.44, C.trim);
  b('gloss', 1.3, 0.05, 3.42, 1.96, 2.0, 3.46, '#dfe6e2'); // porte ouverte dans le recoin
  b('metal', 0.05, 1.05, 2.9, 0.08, 1.9, 2.93, '#c8ccce'); b('metal', 0.05, 1.88, 2.9, 0.26, 1.9, 2.93, '#c8ccce'); B.geo('metal', cyl(0.08, 0.02, 20), M4(...P(0.26, 1.87, 2.915)), '#c8ccce'); B.geo('gloss', cyl(0.13, 0.27, 20, 0.16), M4(...P(0.98, 0.14, 3.72)), '#2f78b7'); B.geo('gloss', cyl(0.17, 0.05, 24), M4(...P(0.6, 0.42, 3.56), 0, 0, 0, 1, 1, 1.15), '#ffffff'); b('metal', 0.02, 1.1, 2.66, 0.03, 1.6, 3.0, '#eef3f5');
  // armoire : portes et poignées ; étagère, livres, ordinateur, lampe
  b('iron', 2.412, 0.1, 1.565, 2.42, 2.02, 1.575, '#7c6647'); for (const v of [1.52, 1.61]) b('metal', 2.4, 0.95, v, 2.42, 1.15, v + 0.012, '#888888');
  b('pale', 2.7, 1.35, 2.42, 2.99, 1.38, 3.5); for (let i = 0; i < 11; i++) b('fabric', 2.76, 1.38, 2.5 + i * 0.04, 2.95, 1.57 + rnd() * 0.08, 2.532 + i * 0.04, ['#7b1b1f', '#c9a21d', '#1f3d7a', '#2f6a3c', '#d8d4ca'][i % 5]); B.geo('gloss', cyl(0.06, 0.12, 16, 0.075), M4(...P(2.85, 1.44, 3.3)), '#b8532f'); shrub(B, ...P(2.85, 1.48, 3.3), 0.34);
  b('metal', 2.52, 0.74, 2.86, 2.78, 0.755, 3.22, '#a9adb0'); B.geo('iron', new THREE.BoxGeometry(0.012, 0.24, 0.36), M4(...P(2.82, 0.87, 3.04), 0, 0, -0.2), '#1d2224'); b('iron', 2.7, 0.74, 3.44, 2.72, 1.08, 3.46, C.dark); B.geo('gloss', cyl(0.09, 0.1, 18, 0.04), M4(...P(2.66, 1.08, 3.45)), C.yellow);
  // ventilateur de plafond, réserve de climatisation, prise, applique, patères, tapis
  const fan = P(1.55, 2.62, 1.45); B.geo('iron', cyl(0.018, 0.3, 8), M4(fan[0], fan[1] + 0.18, fan[2]), C.dark); B.geo('gloss', cyl(0.1, 0.1, 20), M4(...fan), C.dark); for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(0.5, 0.012, 0.12); g.translate(0.34, 0, 0); g.rotateX(0.16); B.geo('pale', g, M4(...fan, 0, 0.4 + (i * Math.PI) / 2), '#ffffff'); }
  b('gloss', 0.004, 2.3, 1.2, 0.02, 2.42, 1.34, '#dcdcd8'); for (let i = 0; i < 4; i++) b('metal', 1.68 + i * 0.09, 1.6, 0.01, 1.7 + i * 0.09, 1.66, 0.05, '#77797b'); b('fabric', 1.69, 0.9, 0.03, 1.94, 1.6, 0.08, '#c94f3d');
  b('fabric', 1.2, 0, 0.75, 2.2, 0.012, 2.15, '#d6a35a'); for (let i = 0; i < 5; i++) b('fabric', 1.2, 0.012, 0.85 + i * 0.27, 2.2, 0.014, 0.92 + i * 0.27, '#1f6b57', false);
  b('lamp', 1.5, q - 0.03, 2.75, 1.76, q - 0.003, 3.0, '#ffffff', false); b('lamp', 0.5, 2.6, 3.0, 0.72, 2.63, 3.2, '#ffffff', false);
  return B;
}
