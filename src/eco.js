// Version « maximum de chambres » pour Pekanbaru. Un bloc = 10 × 50 m : deux rangées face à face, 3 niveaux.
// Bloc s = -1 : x de -10 à 0 ; bloc s = 1 : x de 0 à 10. Dans un bloc, r = rangée (-1 gauche, 1 droite), i = travée depuis la rue.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Batch, M4, rnd } from './kit.js';
import { cyl, shrub, palm, moto, house } from './build.js';

// W et D : gabarit dans lequel la chambre est dessinée ; WW et DD : cotes réelles de la version affichée.
const H = 3, W = 2.65, D = 3.9, Y0 = 0.3, h = H - 0.15;
const CFG = {
  a: { W: 2.65, D: 3.9, N: 17, IN: 1.1, Z0: 3, PARK: 5, S: [6, 14], K: 11, F: 3, M: 0, BK: -42.2, TK: [-37.4, -39.2] }, // blocs de 10 m : terrains 10 × 50 et 20 × 50
  b: { W: 3, D: 3.3, N: 14, IN: 0.95, Z0: 3.05, PARK: 3, S: [4, 11], K: 9, F: 3, M: 0, BK: -39.1, TK: [-30.71, -32.19] }, // blocs de 8,5 m : terrain 17 × 47 près de l'UNRI
  // petit départ : 14 × 33 m, 2 niveaux, studios de 3 × 4,5 m avec coin cuisine et fenêtre à l'arrière ; M = passage libre de chaque côté
  c: { W: 3, D: 4.5, N: 6, IN: 1, Z0: 2, PARK: 0, S: [2, -1], K: -1, F: 2, M: 1.5, BK: -25, TK: [-5.5], KIT: true },
};
for (const c of Object.values(CFG)) Object.assign(c, { H, Y0, HW: c.IN + c.D, LOT: c.IN + c.D + c.M, REAR: c.Z0 - c.N * c.W });
export let E = CFG.a;
let WW, DD, N, IN, Z0, PARK, HW, REAR, FLOORS, LOT, BK, KIT;
const C = { wall: '#ece5d6', base: '#6d6a64', trim: '#fbf8f0', door: '#1f6b57', dark: '#23292a', yellow: '#eab02c', roof: '#d9dcda' };

// à quoi sert chaque travée : c'est la seule source du nombre de chambres
const useOf = (c, f, r, i) => (r < 0 && i === c.S[0]) || (r > 0 && i === c.S[1]) ? 'stairs' : r < 0 && i === c.K ? 'kitchen' : f === 0 && i < c.PARK ? 'park' : f === 0 && r > 0 && i === c.PARK ? 'laundry' : 'room';
export const use = (f, r, i) => useOf(E, f, r, i);
const seqOf = (c) => Array.from({ length: c.F }, (_, f) => f).map((f) => [-1, 1].flatMap((r) => Array.from({ length: c.N }, (_, i) => [r, i]).filter(([a, i]) => useOf(c, f, a, i) === 'room')));
for (const c of Object.values(CFG)) { c.seq = seqOf(c); c.rooms = c.seq.reduce((n, a) => n + a.length, 0); }
export const ROOMS = { a: CFG.a.rooms, b: CFG.b.rooms, c: CFG.c.rooms };
export const roomIndex = (f, r, i) => E.seq[f].findIndex(([a, b]) => a === r && b === i) + 1;
export function configure(k) { E = CFG[k]; ({ W: WW, D: DD, N, IN, Z0, PARK, HW, REAR, F: FLOORS, LOT, BK, KIT = false } = E); return E; }
configure('a');
// commerces au rez-de-chaussée du terrain UNRI, tous sauf un dans la moitié construite en premier (A, s = -1)
export const shopAt = (s, r) => (E !== CFG.b ? null : s < 0 ? (r < 0 ? 'warung' : 'air') : r > 0 ? 'warung' : null);
// gabarit → cotes réelles : on déplace les blocs de meubles sans les déformer
const su = (u) => (u >= 1.6 ? u + WW - W : u), sv = (v) => (v >= 1.4 ? v + DD - D : v);
export const inRoom = (u, y, v) => [su(u) - WW / 2, y, DD / 2 - sv(v)];
export let MOTOS = 0, AC = 0;

/* ---------- mobilier : u = largeur, y = hauteur, v = profondeur depuis la coursive ---------- */
function furnish(B, map, full) {
  const b = (k, u0, y0, v0, u1, y1, v1, c, o = full) => B.box(k, ...map(u0, y0, v0), ...map(u1, y1, v1), c, o);
  const soft = (u0, y0, v0, u1, y1, v1, c, r = 0.05) => {
    if (!full) return b('fabric', u0, y0, v0, u1, y1, v1, c);
    B.geo('fabric', new RoundedBoxGeometry(u1 - u0, y1 - y0, v1 - v0, 4, r), M4(...map((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2)), c);
  };
  // lit de 90 à côté de la salle d'eau, tiroirs dessous, placard au-dessus de la tête
  b('pale', 1.64, 0.05, 1.74, 2.59, 0.34, 3.76); soft(1.65, 0.32, 1.75, 2.58, 0.52, 3.75, '#f4f1ea');
  soft(1.63, 0.36, 1.73, 2.6, 0.57, 2.95, '#2f7d8c', 0.08); soft(1.78, 0.5, 3.3, 2.44, 0.64, 3.68, '#fbfaf6', 0.06);
  if (!KIT) b('pale', 1.33, 1.85, 3.4, 2.59, 2.5, 3.77);
  if (KIT) { // coin cuisine sous la fenêtre (évier, plaque 2 feux, petit frigo), bureau contre le mur
    b('paint', 0.07, 0, 0.14, 1.4, 0.84, 0.68, C.trim); b('gloss', 0.06, 0.84, 0.13, 1.42, 0.88, 0.7, '#3e4446'); b('metal', 0.16, 0.882, 0.22, 0.6, 0.9, 0.6, '#c8ccce', false); b('gloss', 0.76, 0.88, 0.2, 1.32, 0.94, 0.6, '#17191a');
    b('gloss', 0.72, 0.06, 0.66, 1.34, 0.8, 0.7, '#dfe3e5');
    b('pale', 0.07, 0.72, 0.86, 0.6, 0.76, 1.39); b('pale', 0.07, 0.72, 1.39, 0.6, 0.76, 1.44); b('pale', 0.07, 0, 0.86, 0.58, 0.72, 0.9); b('pale', 0.07, 0, 1.42, 0.58, 0.72, 1.44);
    b('gloss', 0.66, 0.42, 0.98, 1.04, 0.46, 1.36, C.yellow); b('gloss', 1.0, 0.6, 0.98, 1.04, 0.86, 1.36, C.yellow); for (const [u, v] of [[0.67, 0.99], [1.02, 0.99], [0.67, 1.33], [1.02, 1.33]]) b('iron', u, 0, v, u + 0.02, 0.44, v + 0.02, C.dark, false);
  } else {
  // bureau sous la fenêtre, chaise, armoire contre la salle d'eau
  b('pale', 0.07, 0.72, 0.14, 1.4, 0.76, 0.64); b('pale', 0.07, 0, 0.16, 0.11, 0.72, 0.62); b('pale', 1.36, 0, 0.16, 1.4, 0.72, 0.62);
  b('gloss', 0.62, 0.42, 0.72, 1.0, 0.46, 1.1, C.yellow); b('gloss', 0.62, 0.6, 1.07, 1.0, 0.86, 1.1, C.yellow);
  for (const [u, v] of [[0.63, 0.73], [0.97, 0.73], [0.63, 1.07], [0.97, 1.07]]) b('iron', u, 0, v, u + 0.02, 0.44, v + 0.02, C.dark, false);
  }
  b('pale', 0.06, 0.05, 1.46, 0.56, 2.2, 2.08);
  // salle d'eau 1,2 × 1,2 m, gaine d'air derrière
  b('paint', 0.05, 0, 2.1, 0.62, 2.3, 2.16, C.trim); b('paint', 1.24, 0, 2.1, 1.31, 2.3, 3.78, C.trim); b('paint', 0.62, 2.02, 2.1, 1.24, 2.3, 2.16, C.trim);
  b('paint', 0.05, 0, 3.38, 1.31, 1.8, 3.43, C.trim); b('paint', 0.05, 2.15, 3.38, 1.31, h, 3.43, C.trim); b('paint', 1.24, 2.3, 3.38, 1.31, h, 3.78, C.trim);
  b('gloss', 0.12, 0, 2.86, 0.48, 0.4, 3.26, '#ffffff'); b('gloss', 0.1, 0.38, 3.2, 0.5, 0.78, 3.37, '#ffffff');
  b('gloss', 0.06, 0.72, 2.22, 0.36, 0.86, 2.58, '#ffffff');
}

/* ---------- un bloc de 10 m par lot, pour montrer un ou deux terrains ---------- */
export function eco() {
  const wings = [], yards = [];
  for (const s of [-1, 1]) {
    const B = new Batch(), G = new Batch(), c = s * LOT; let motos = 0;
    const X = (k, x0, y0, z0, x1, y1, z1, col, o) => B.box(k, c + x0, y0, z0, c + x1, y1, z1, col, o), Y = (k, x0, y0, z0, x1, y1, z1, col, o) => G.box(k, c + x0, y0, z0, c + x1, y1, z1, col, o);
    const rail = (ax, at, from, to, y) => { // garde-corps le long de z ou de x
      const p = (a, b, ya, yb, t) => (ax === 'z' ? X('iron', at - t, ya, a, at + t, yb, b, C.dark, false) : X('iron', a, ya, at - t, b, yb, at + t, C.dark, false));
      const a = Math.min(from, to), b = Math.max(from, to); if (b - a < 0.06) return;
      p(a, b, y + 1, y + 1.05, 0.025); p(a, b, y + 0.08, y + 0.11, 0.015); const n = Math.max(1, Math.round((b - a) / 0.14)); for (let i = 0; i <= n; i++) { const q = a + ((b - a) * i) / n; p(q - 0.008, q + 0.008, y, y + 1, 0.008); }
    };
    const zp = Z0 - PARK * WW;
    X('paint', -HW, -0.12, zp, HW, Y0 - 0.03, REAR, C.base); X('paver', -IN, Y0 - 0.03, zp, IN, Y0, REAR, '#e8e2d6'); X('paver', -IN, -0.12, zp + 0.35, IN, 0.09, zp, '#e8e2d6');
    for (let f = 0; f < FLOORS; f++) {
      const y = Y0 + f * H, top = y + h;
      if (f) { // couloir plein d'un mur à l'autre ; grilles métalliques au milieu, entre deux portes, pour le jour et l'air
        for (const q of [-1, 1]) { X('paver', q * 0.4, y - 0.05, Z0, q * IN, y, REAR, '#e8e2d6'); X('paint', q * 0.4, y - 0.14, Z0, q * IN, y - 0.05, REAR, C.trim); }
        let z = Z0; for (let i = 1; i <= N; i++) { const a = Z0 - i * WW + 0.65, e = i === N ? REAR : a; X('paver', -0.4, y - 0.05, z, 0.4, y, e, '#e8e2d6'); X('paint', -0.4, y - 0.14, z, 0.4, y - 0.05, e, C.trim); if (i === N) break; for (let q = 0; q <= 26; q++) X('iron', -0.4, y - 0.035, a - q * 0.05, 0.4, y - 0.002, a - q * 0.05 - 0.012, '#7f8689', false); for (const x of [-0.39, -0.13, 0.13, 0.378]) X('iron', x, y - 0.035, a, x + 0.012, y - 0.004, a - 1.3, '#7f8689', false); z = a - 1.3; }
        rail('x', Z0 - 0.04, -IN, IN, y); X('paint', -IN, y - 0.3, Z0 + 0.1, IN, y, Z0 - 0.02, C.yellow);
      }
      for (const r of [-1, 1]) {
        for (let i = 0; i < N; i++) {
          const kind = use(f, r, i), coin = kind === 'laundry' && E !== CFG.a && s < 0, dry = kind === 'laundry' && E === CFG.b && s > 0, flip = i % 2;
          const plan = kind === 'room' ? [su, sv] : kind === 'stairs' ? [(u) => (u * WW) / W, (v) => (v > 0.79 ? v + DD - D : v)] : [(u) => (u * WW) / W, (v) => (v * DD) / D];
          const map = (u, q, v) => { u = plan[0](u); if (flip) u = WW - u; return [c + r * (IN + plan[1](v)), y + q, r > 0 ? Z0 - (i + 1) * WW + u : Z0 - i * WW - u]; };
          const b = (k, u0, y0, v0, u1, y1, v1, col, o) => B.box(k, ...map(u0, y0, v0), ...map(u1, y1, v1), col, o), t = 0.12, w = D - t;
          // plancher : percé au-dessus de l'escalier
          if (kind === 'stairs' && f) b('paint', 0, -0.15, 0, W, 0, 0.8, '#d4cec1');
          else if (kind !== 'park') { if (f) b('paint', 0, -0.15, 0, W, -0.03, D, C.trim); b('tile', 0, -0.03, 0, W, 0, D); }
          // mur mitoyen et refends
          if (kind === 'park') { if (i % 2 === 0) b('paint', flip ? 0 : 0, -0.42, 0, 0.2, h, 0.2, C.trim); continue; }
          if (KIT && kind === 'room') { // mur arrière libre : fenêtre au-dessus du lit, aération de la salle d'eau
            b('paint', 0, 0, w, 0.3, h, D, C.wall); b('paint', 0.3, 0, w, 1, 1.8, D, C.wall); b('paint', 0.3, 2.15, w, 1, h, D, C.wall); b('paint', 1, 0, w, 1.7, h, D, C.wall); b('paint', 1.7, 0, w, 2.5, 1, D, C.wall); b('paint', 1.7, 2, w, 2.5, h, D, C.wall); b('paint', 2.5, 0, w, W, h, D, C.wall);
            b('roster', 0.3, 1.8, w + 0.04, 1, 2.15, w + 0.07, '#ffffff', false); for (let q = 0; q < 7; q++) b('glass', 1.72, 1.03 + q * 0.138, w + 0.04, 2.48, 1.13 + q * 0.138, w + 0.07, '#8fa5a6', false);
          } else b('paint', 0, 0, w, W, h, D, C.wall); b('paint', 0, 0, 0, 0.05, h, D, C.trim); b('paint', W - 0.05, 0, 0, W, h, D, C.trim);
          if (kind === 'room') {
            b('paint', 0, 0, 0, 0.2, h, t, C.wall); b('paint', 1.42, 0, 0, 1.68, h, t, C.wall); b('paint', 2.53, 0, 0, W, h, t, C.wall);
            b('paint', 0.2, 0, 0, 1.42, 0.95, t, C.wall); b('paint', 0.2, 2.1, 0, 1.42, 2.2, t, C.wall); b('paint', 0.2, 2.55, 0, 2.53, h, t, C.wall); b('paint', 1.68, 2.1, 0, 2.53, 2.2, t, C.wall);
            b('roster', 0.2, 2.2, 0.03, 1.42, 2.55, 0.08, '#ffffff', false); b('roster', 1.68, 2.2, 0.03, 2.53, 2.55, 0.08, '#ffffff', false);
            const lit = rnd() > 0.35; for (let q = 0; q < 8; q++) b(lit ? 'lit' : 'glass', 0.24, 1 + q * 0.135, 0.05, 1.38, 1.1 + q * 0.135, 0.085, lit ? '#cfd8d6' : '#8fa5a6', false);
            for (const u of [0.2, 0.79, 1.38]) b('iron', u, 0.95, 0.02, u + 0.04, 2.1, 0.11, C.trim, false);
            b('gloss', 1.72, 0, 0.03, 2.49, 2.08, 0.08, C.door); b('gloss', 1.68, 0, -0.01, 1.73, 2.1, 0.13, C.trim); b('gloss', 2.48, 0, -0.01, 2.53, 2.1, 0.13, C.trim); b('metal', 1.8, 1, -0.02, 1.94, 1.03, 0.03, '#d8d8d8', false);
            furnish(B, map, false);
          } else if (kind === 'stairs') {
            const tr = 0.26, ri = H / 16;
            if (f < FLOORS - 1) {
              for (let q = 0; q < 7; q++) { const v = 0.8 + q * tr; b('paint', 0.06, Math.max(0, (q + 1) * ri - 0.3), v, 1.24, (q + 1) * ri, v + tr, q % 2 ? '#c9c3b6' : '#d4cec1'); const v2 = 2.62 - q * tr; b('paint', 1.4, (q + 9) * ri - 0.3, v2, 2.59, (q + 9) * ri, v2 - tr, q % 2 ? '#c9c3b6' : '#d4cec1'); b('iron', 1.27, (q + 1) * ri, v + 0.12, 1.29, (q + 1) * ri + 0.95, v + 0.14, C.dark, false); b('iron', 1.36, (q + 9) * ri, v2 - 0.14, 1.38, (q + 9) * ri + 0.95, v2 - 0.12, C.dark, false); }
              b('paint', 0.05, 8 * ri - 0.15, 2.62, W - 0.05, 8 * ri, w, '#d4cec1');
            }
            if (f) { b('iron', 0.06, 1, 0.8, 1.3, 1.05, 0.84, C.dark, false); if (f === FLOORS - 1) b('iron', 0.06, 0.5, 0.8, 1.3, 0.53, 0.83, C.dark, false); }
          } else {
            b('paint', 0, 0, 0, 1.25, 0.95, 0.1, C.yellow); b('paint', 0, 2.4, 0, W, h, 0.12, C.wall); b('lamp', 1.2, h - 0.03, 1.7, 1.5, h - 0.005, 2.1, '#ffffff', false);
            if (kind === 'kitchen') {
              b('paint', 0.06, 0, 0.3, 0.62, 0.84, 3.76, C.trim); b('gloss', 0.05, 0.84, 0.28, 0.66, 0.88, 3.77, '#3e4446'); b('gloss', 0.05, 0.88, 0.3, 0.07, 1.5, 3.76, '#a9cdc6', false); b('pale', 0.06, 1.55, 0.6, 0.38, 2.1, 3.5);
              for (const v of [0.45, 2.95]) b('metal', 0.16, 0.885, v, 0.54, 0.9, v + 0.6, '#c8ccce', false);
              for (const v of [1.3, 1.85, 2.4]) { b('gloss', 0.14, 0.88, v, 0.56, 0.95, v + 0.48, '#17191a'); for (const q of [0.13, 0.36]) { const m = map(0.35, 0.965, v + q); B.geo('iron', cyl(0.08, 0.03, 14), M4(...m), '#4a4d50'); } }
              b('gloss', 1.95, 0, 3.12, 2.58, 1.8, 3.76, '#d5d8da'); b('pale', 2.12, 0.72, 0.9, 2.59, 0.77, 2.9); for (const v of [0.95, 2.8]) b('iron', 2.2, 0, v, 2.25, 0.72, v + 0.05, C.dark);
              for (const v of [1.15, 1.8, 2.45]) { const m = map(1.85, 0.22, v + 0.1); B.geo('gloss', cyl(0.15, 0.44, 16), M4(...m), C.yellow); }
            } else if (coin) { // laverie en libre-service : 4 colonnes laveuse + séchante, banc, table à plier
              for (let q = KIT ? 2 : 0; q < 4; q++) { const v = 0.55 + q * 0.83; for (const y0 of [0, 0.98]) { b('gloss', 1.86, y0, v, 2.58, y0 + 0.95, v + 0.76, y0 ? '#f4f5f5' : '#dfe5e8'); const m = map(1.85, y0 + 0.42, v + 0.38); B.geo('metal', cyl(0.27, 0.04, 28), M4(...m, Math.PI / 2), '#aeb6ba'); B.geo('glass', cyl(0.21, 0.06, 28), M4(...m, Math.PI / 2), '#3d4a52'); b('gloss', 1.845, y0 + 0.78, v + 0.1, 1.86, y0 + 0.88, v + 0.66, C.door, false); } }
              b('pale', 0.3, 0.42, 1.5, 0.66, 0.47, 3.6); for (const v of [1.6, 3.45]) b('iron', 0.42, 0, v, 0.48, 0.42, v + 0.06, C.dark);
            } else if (dry) { for (const u of [0.5, 1, 1.5, 2, 2.4]) { b('iron', u, 2.1, 0.5, u + 0.012, 2.112, 3.6, '#d9d9d6', false); for (let q = 0; q < 4; q++) b('fabric', u, 1.4 + rnd() * 0.25, 0.7 + q * 0.72, u + 0.012, 2.1, 1.25 + q * 0.72, ['#f3f0e8', '#3f7fa6', '#c94f3d', '#e6bd4a'][(q + Math.round(u * 2)) % 4], false); }
            } else { // buanderie
              for (let q = 0; q < 5; q++) { const v = 0.4 + q * 0.67; b('gloss', 0.06, 0, v, 0.64, 0.86, v + 0.6, '#eceeef'); b('glass', 0.64, 0.24, v + 0.13, 0.65, 0.6, v + 0.47, '#4a565e', false); }
              for (const u of [1.5, 1.85, 2.2]) { b('iron', u, 2.1, 0.7, u + 0.012, 2.112, 3.6, '#d9d9d6', false); for (let q = 0; q < 4; q++) b('fabric', u, 1.45 + rnd() * 0.2, 0.8 + q * 0.7, u + 0.012, 2.1, 1.35 + q * 0.7, ['#f3f0e8', '#3f7fa6', '#c94f3d', '#e6bd4a'][(q + i) % 4], false); }
            }
          }
          // en toiture : évent de la gaine commune et moteurs de clim, un par chambre de la travée (rien ne souffle dans le couloir)
          if (f === FLOORS - 1 && kind === 'room') {
            if (flip) { const m = map(W, h + 0.45, 3.68); B.geo('paint', cyl(0.07, 0.7, 12), M4(...m), '#f4f4f0'); B.geo('paint', cyl(0.11, 0.05, 12), M4(m[0], m[1] + 0.38, m[2]), '#f4f4f0'); }
            const n = E.seq.filter((_, q) => use(q, r, i) === 'room').length; AC += s < 0 ? n : 0;
            for (let q = 0; q < n; q++) { const z = Z0 - (i + 0.5) * WW + (q - (n - 1) / 2) * 0.8, x = r * (HW - 0.95), yy = top + 0.42; X('gloss', x - 0.13, yy, z - 0.34, x + 0.13, yy + 0.48, z + 0.34, '#eef0ef'); B.geo('iron', cyl(0.18, 0.02, 18), M4(c + x - r * 0.135, yy + 0.24, z + 0.06, 0, 0, Math.PI / 2), '#3a3f43'); X('iron', x - 0.12, yy - 0.2, z - 0.3, x + 0.12, yy, z - 0.27, C.dark, false); X('iron', x - 0.12, yy - 0.2, z + 0.27, x + 0.12, yy, z + 0.3, C.dark, false); }
          }
        }
        // pignon sur rue : enduit, claustra, bandeau
        if (f) { const a = r * IN, e = r * HW; X('paint', a, y - 0.15, Z0, e, top + 0.15, Z0 + 0.1, f === 1 ? C.yellow : C.wall); X('paint', a, y - 0.3, Z0, e, y, Z0 + 0.16, C.trim); X('roster', r * 1.75, y + 0.95, Z0 + 0.11, r * 2.95, y + 2.15, Z0 + 0.13, '#ffffff', false); }
        else {
          if (E !== CFG.a && s < 0 && r > 0) { X('paint', IN, Y0, zp, HW, Y0 + 0.5, zp + 0.1, C.door); X('paint', IN, Y0 + 2.2, zp, HW, top, zp + 0.1, C.wall); for (const x of [IN, IN + 1.05, IN + 2.15, HW - 0.12]) X('iron', x, Y0 + 0.5, zp, x + 0.06, Y0 + 2.2, zp + 0.08, C.trim); X('clear', IN, Y0 + 0.5, zp + 0.03, HW, Y0 + 2.2, zp + 0.05, '#dff0f0', false); B.quad('sign0', [c + IN + (DD - 3.1) / 2, Y0 + 2.27, zp + 0.13], [3, 0, 0], [0, 0.5, 0]); }
          else X('paint', r * IN, Y0, zp, r * HW, top, zp + 0.1, C.wall);
          const shop = shopAt(s, r), sx = Math.min(r * IN, r * HW), zb = Z0 - WW;
          if (shop) { // local de 3 × 3,3 m sous l'étage, ouvert sur la rue
            X('tile', sx, -0.12, Z0, sx + DD, 0.02, zb); X('paint', sx, 0, zb, sx + DD, top, zb + 0.1, C.trim); X('paint', r * IN, 0, Z0, r * (IN + 0.1), top, zb, C.wall); X('paint', sx, 2.5, Z0, sx + DD, top, Z0 + 0.1, C.wall); X('metal', sx + 0.1, 2.36, Z0 - 0.12, sx + DD - 0.1, 2.52, Z0 + 0.06, '#aab0b3');
            B.quad(shop === 'air' ? 'sign2' : 'sign1', [c + sx + 0.15, 2.56, Z0 + 0.12], [3, 0, 0], [0, 0.5, 0]); X('lamp', sx + 1.3, top - 0.04, Z0 - 1.3, sx + 2, top - 0.01, Z0 - 1.6, '#ffffff', false);
            for (let q = 0; q < 6; q++) X('fabric', sx + 0.1 + q * 0.52, 2.3 - 0.02, Z0 + 0.1, sx + 0.1 + (q + 1) * 0.52, 2.34, Z0 + 0.95, q % 2 ? '#fbf8f0' : shop === 'air' ? '#1f6f9e' : '#b9381f');
            if (shop === 'air') { for (let q = 0; q < 3; q++) B.geo('gloss', cyl(0.26, 1.5, 20), M4(c + sx + 0.6 + q * 0.75, 0.78, zb + 0.5), '#b9c4ca'); X('gloss', sx + 0.4, 0, Z0 - 0.9, sx + 2.9, 0.9, Z0 - 1.4, '#e8eef0'); for (let q = 0; q < 6; q++) B.geo('glass', cyl(0.14, 0.42, 14), M4(c + sx + 0.62 + q * 0.42, 1.12, Z0 - 1.15), '#5fa9d8'); }
            else { X('pale', sx + 0.3, 0, Z0 - 0.5, sx + 2.4, 0.95, Z0 - 0.95); for (const y0 of [0.5, 1.05, 1.6]) { X('pale', sx + 0.2, y0, zb + 0.12, sx + 3.1, y0 + 0.04, zb + 0.5); for (let q = 0; q < 13; q++) X('fabric', sx + 0.28 + q * 0.21, y0 + 0.04, zb + 0.18, sx + 0.42 + q * 0.21, y0 + 0.2 + rnd() * 0.18, zb + 0.42, ['#c9a21d', '#b9381f', '#2f6a3c', '#1f3d7a', '#e8e3d6'][(q * 3 + Math.round(y0 * 4)) % 5]); } X('gloss', sx + 2.55, 0, Z0 - 1.5, sx + 3.15, 1.8, Z0 - 2.1, '#c9302a'); }
          } X('paint', r * HW, -0.12, Z0, r * (HW - 0.12), top, zp, C.wall); if (PARK) for (const z of [Z0 - 0.02, zp + 0.3]) X('paint', r * IN, -0.12, z, r * (IN + 0.22), top, z - 0.22, C.trim); X('paint', r * (HW - 0.22), -0.12, Z0 - 0.02, r * HW, top, Z0 - 0.24, C.trim); }
      }
      if (!f && PARK) { X('paint', -HW, top, Z0, -IN, top + 0.12, zp, C.trim); X('paint', IN, top, Z0, HW, top + 0.12, zp, C.trim); for (const z of [1, -2.2, -5.4]) for (const x of [-2.8, 2.8]) X('lamp', x - 0.3, top - 0.03, z, x + 0.3, top, z + 0.12, '#ffffff', false); }
      for (let i = 0; i < N; i++) B.geo('lamp', cyl(0.07, 0.03, 12), M4(c, top - 0.02 + (f === FLOORS - 1 ? 0.2 : 0), Z0 - (i + 0.5) * WW));
      X('paint', -HW, y - 0.3, REAR, HW, top + 0.15, REAR - 0.08, C.wall); X('roster', -0.6, y + 1, REAR + 0.02, 0.6, y + 2.2, REAR + 0.03, '#ffffff', false);
    }
    // toit : deux pans clairs vers l'extérieur, lanterneau translucide surélevé au milieu (jour + air chaud qui sort)
    const eave = Y0 + FLOORS * H, len = Z0 - REAR + 0.9, mz = (Z0 + REAR) / 2 + 0.25, run = HW - 0.85, rise = 0.55, L = Math.hypot(run, rise), a = Math.atan2(rise, run);
    for (const r of [-1, 1]) {
      const cx = c + r * (0.85 + run / 2), cy = eave + 0.12 + rise / 2;
      X('paint', r * IN, eave - 0.15, Z0, r * HW, eave - 0.03, REAR, C.trim);
      B.geo('paint', new THREE.BoxGeometry(L, 0.06, len), M4(cx, cy, mz, 0, 0, -r * a), C.roof); for (let i = 0; i * 0.508 < len; i++) B.geo('paint', new THREE.BoxGeometry(L, 0.035, 0.05), M4(cx, cy + 0.045, Z0 + 0.65 - i * 0.508, 0, 0, -r * a), '#eef0ee');
      B.occ.push([Math.min(c + r * 0.85, c + r * HW), eave + 0.1, REAR, Math.max(c + r * 0.85, c + r * HW), eave + 0.45, Z0 + 0.6]);
      for (let i = 0; Z0 - 0.16 - i * 5.6 > REAR; i++) X('iron', r * 0.98, eave - 0.1, Z0 - 0.1 - i * 5.6, r * 1.04, eave + 1.05, Z0 - 0.16 - i * 5.6, C.dark, false);
      for (let i = 0; Z0 + 0.6 - i * 1.9 - 1.8 > REAR - 0.6; i++) X('clear', r * 0.04, eave + 1.06, Z0 + 0.6 - i * 1.9, r * 1.35, eave + 1.09, Z0 + 0.6 - i * 1.9 - 1.87, '#dff0f0', false);
      X('iron', r * 1.3, eave + 1.0, Z0 + 0.6, r * 1.36, eave + 1.06, REAR, C.dark, false);
    }
    X('iron', -0.04, eave + 1.0, Z0 + 0.6, 0.04, eave + 1.1, REAR, C.dark, false);
    for (const q of [-1, 1]) B.geo('wood', new THREE.BoxGeometry(0.1, 1.25, 0.06), M4(c + q * 0.2, eave + 1.35, Z0 + 0.66, 0, 0, -q * 0.6), '#d8a070'); // selembayung
    for (const z of E.TK) { X('iron', 2.4, eave + 0.3, z + 0.75, 3.9, eave + 0.95, z - 0.75, '#4a4f52'); B.geo('gloss', cyl(0.7, 1.4, 28), M4(c + 3.15, eave + 1.65, z), '#e2701c'); B.geo('gloss', cyl(0.7, 0.22, 28, 0.28), M4(c + 3.15, eave + 2.46, z), '#e2701c'); }

    /* ----- parcelle et motos ----- */
    Y('paver', -LOT, -0.5, 8, LOT, -0.12, REAR - 0.15); for (const x of [-LOT, LOT - 0.1]) Y('paint', x, -0.12, 8, x + 0.1, 1.95, KIT ? BK : Z0, '#ddd5c4');
    if (KIT) { // arrière libre : place réservée pour 3 travées de plus (12 studios), jardin et linge en attendant
      Y('grass', -LOT, -0.5, REAR - 0.15, LOT, -0.13, BK); Y('paint', -LOT, -0.12, BK + 0.1, LOT, 1.95, BK, '#ddd5c4');
      for (const x of [-HW, HW - 0.08]) Y('paint', x, -0.13, REAR - 0.3, x + 0.08, -0.1, BK + 0.4, '#fbf8f0', false); Y('paint', -HW, -0.13, BK + 0.4, HW, -0.1, BK + 0.48, '#fbf8f0', false); for (let q = 1; q < 3; q++) Y('paint', -HW, -0.13, REAR - q * WW, HW, -0.11, REAR - q * WW - 0.06, '#fbf8f0', false);
      for (let q = 0; q < 9; q++) shrub(G, c - LOT + 0.6 + rnd() * 0.5, -0.14, REAR - 0.8 - q * 0.9, 0.7 + rnd() * 0.5); for (let q = 0; q < 9; q++) shrub(G, c + LOT - 0.6 - rnd() * 0.5, -0.14, REAR - 0.8 - q * 0.9, 0.7 + rnd() * 0.5);
      for (const x of [2.6, 3.1, 3.6]) { Y('iron', x, 1.7, REAR - 1.4, x + 0.012, 1.712, REAR - 5, '#d9d9d6', false); for (let q = 0; q < 4; q++) if (rnd() > 0.25) Y('fabric', x, 1 + rnd() * 0.2, REAR - 1.6 - q * 0.85, x + 0.012, 1.7, REAR - 2.2 - q * 0.85, ['#f3f0e8', '#3f7fa6', '#c94f3d', '#e6bd4a'][(q + Math.round(x)) % 4], false); }
      for (const z of [REAR - 1.4, REAR - 5]) for (const x of [2.5, 3.7]) Y('iron', x, -0.12, z, x + 0.06, 1.75, z - 0.06, C.dark);
    }
    for (const q of [-1, 1]) if (!shopAt(s, q)) { Y('paint', q * 2.7, -0.12, 7.88, q * LOT, 1.35, 8, '#ddd5c4'); Y('paint', q * 2.7, -0.12, 7.8, q * 2.98, 1.75, 8.05, C.yellow); }
    if (!shopAt(s, 1)) for (let x = 3; x < (KIT ? 4.9 : HW - 0.2); x += 0.14) Y('iron', x, 0.05, 7.72, x + 0.03, 1.5, 7.75, C.dark, false); if (!shopAt(s, 1)) for (const y of [0.05, 0.75, 1.47]) Y('iron', 3, y, 7.71, KIT ? 4.95 : HW - 0.15, y + 0.05, 7.76, C.dark, false);
    const cols = ['#b01820', '#1c1d20', '#e8e8e6', '#26508f', '#b9bcbe', '#1c1d20', '#d58a12'], place = (x, z, ry, k) => { motos++; Y('paint', x - 0.85, -0.12, z + 0.35, x + 0.85, -0.115, z + 0.33, '#f0ede4', false); if (rnd() > 0.12) moto(G, c + x, z, ry, cols[k % 7]); };
    if (KIT) { // deux rangées le long de la rue et de la façade, passage au milieu
      const row = (x, z, k) => { motos++; Y('paint', x + 0.35, -0.12, z - 0.85, x + 0.37, -0.115, z + 0.85, '#f0ede4', false); if (rnd() > 0.12) moto(G, c + x, z, Math.PI / 2, cols[k % 7]); };
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { row(q * (2.6 + i * 0.72), 6.6, i * 3 + q); if (q < 0) row(q * (2.6 + i * 0.72), 3.3, i * 5 + 1); }
    } else {
    for (let i = 0; 7.1 - i * 0.72 > zp + 0.4; i++) { const z = 7.1 - i * 0.72, free = (r) => !shopAt(s, r) || z < Z0 - WW - 0.45 || z > 5.5; if (free(-1)) place(1.05 - HW, z, Math.PI, i * 3 + 1); if (free(1)) place(HW - 1.05, z, 0, i * 5); }
    for (let i = 0; 4.6 - i * 0.72 > zp + 1.7; i++) place(0, 4.6 - i * 0.72, 0, i * 4 + 2);
    }
    MOTOS = s < 0 ? motos : MOTOS + motos; wings.push(B); yards.push(G);
  }
  /* ----- alentours, et mur + terrain nu quand il n'y a qu'une aile ----- */
  const Z = new Batch(), one = new Batch(), LX = 2 * LOT;
  Z.box('grass', -170, -0.6, 170, 170, -0.26, -170, '#ffffff', false); Z.box('grass', -46, -0.6, 8, -LX, -0.16, -60, '#ffffff', false); Z.box('grass', LX, -0.6, 8, 13.2, -0.16, -60); Z.box('grass', -LX, -0.6, BK, LX, -0.16, -60);
  Z.box('asphalt', -170, -0.6, 10.9, 170, -0.2, 18.4, '#ffffff', false); Z.box('asphalt', 13.2, -0.6, 10.9, 18.6, -0.2, -170, '#ffffff', false); Z.box('paint', -46, -0.6, 8, 13.2, -0.13, 10.9, '#b9b5ad');
  Z.box('grass', 18.6, -0.6, 10.9, 46, -0.16, -60, '#ffffff', false); for (let x = -44; x < 46; x += 3) Z.box('paint', x, -0.2, 14.6, x + 1.4, -0.195, 14.72, '#e6e3da', false);
  [[11.6, 4, 5.4], [11.8, -9, 6.4], [11.5, -22, 5.6], [11.9, -34, 6.8], [-19, 6, 6.4], [-27, 2, 7.5], [-14, -30, 7.4], [-25, -26, 7.8], [24, -4, 7.2], [29, -20, 8], [-6, -48, 7], [5, -50, 8], [-24, 23, 7], [27, 23, 7.5]].forEach(([x, z, q]) => palm(Z, x, z, q, (rnd() - 0.5) * 1.6));
  for (let i = 0; i < 26; i++) shrub(Z, 10.7 + rnd() * 1.6, -0.2, 7 - i * 1.9, 0.9 + rnd() * 0.7);
  house(Z, -17.5, -4.5, 9.5, 11, 3.6, '#e6ddc8'); house(Z, -29, -11, 10, 10, 3.4, '#d9dcd6'); house(Z, -17.5, -19.5, 9, 10, 3.4, '#dcd2c4'); house(Z, 25.5, 3, 9.5, 9, 3.5, '#e3d9c6'); house(Z, 27, -12, 9, 10, 3.3, '#d5dad9'); house(Z, 25, -26, 9, 9, 3.5, '#e8dfcf');
  one.box('paint', 0, -0.12, 8, 0.12, 1.95, BK, '#ddd5c4'); one.box('grass', 0.12, -0.6, 8, LX, -0.16, BK);
  for (let i = 0; i < 16; i++) shrub(one, 1 + rnd() * 8.5, -0.2, 6 - rnd() * 46, 0.6 + rnd() * 0.8);
  return { wings, yards, Z, one };
}

/* ---------- la chambre détaillée ---------- */
export function ecoRoom() {
  const B = new Batch(), P = inRoom, so = DD - D, to = (a, b) => b.map((q, i) => q - a[i]), q = h, w = D - 0.12, a0 = 0.05, a1 = W - 0.05;
  const b = (k, u0, y0, v0, u1, y1, v1, c, o = true) => B.box(k, ...P(u0, y0, v0), ...P(u1, y1, v1), c, o);
  const wall = (k, p, q, a, z, c) => B.quad(k, p, to(p, q), [0, z - a, 0], c);
  const L = (k, v0, v1, a, z, u = a0, c = C.trim) => wall(k, P(u, a, v0), P(u, a, v1), a, z, c), Rr = (k, v0, v1, a, z, u = a1, c = C.trim) => wall(k, P(u, a, v1), P(u, a, v0), a, z, c);
  const K = (k, u0, u1, a, z, v = w, c = C.trim) => wall(k, P(u0, a, v), P(u1, a, v), a, z, c), F = (k, u0, u1, a, z, v = 0.02, c = C.trim) => wall(k, P(u1, a, v), P(u0, a, v), a, z, c);
  L('shell', 0, w, 0, q); Rr('shell', 0, w, 0, q);
  if (KIT) { K('shell', a0, 0.3, 0, q); K('shell', 0.3, 1, 0, 1.8); K('shell', 0.3, 1, 2.15, q); K('shell', 1, 1.7, 0, q); K('shell', 1.7, 2.5, 0, 1); K('shell', 1.7, 2.5, 2, q); K('shell', 2.5, a1, 0, q); b('roster', 0.3, 1.8, w + 0.02, 1, 2.15, w + 0.05, '#ffffff', false); for (const u of [1.7, 2.1, 2.46]) b('iron', u, 1, w, u + 0.04, 2, w + 0.07, C.trim); for (let i = 0; i < 7; i++) b('glass', 1.74, 1.04 + i * 0.137, w + 0.02, 2.46, 1.12 + i * 0.137, w + 0.05, '#b7cccb'); b('gloss', 1.66, 0.96, w - 0.05, 2.54, 1, w + 0.07, C.trim); }
  else K('shell', a0, a1, 0, q); B.quad('shell', P(a0, q, w), to(P(a0, q, w), P(a1, q, w)), to(P(a0, q, w), P(a0, q, 0)), C.trim);
  F('shell', a0, 0.2, 0, q); F('shell', 1.42, 1.68, 0, q); F('shell', 2.53, a1, 0, q); F('shell', 0.2, 1.42, 0, 0.95); F('shell', 0.2, 1.42, 2.1, 2.2); F('shell', 0.2, 2.53, 2.55, q); F('shell', 1.68, 2.53, 2.1, 2.2);
  b('paint', -0.05, -0.3, -0.1, W + 0.05, -0.02, D + 0.02, C.base); b('tile', a0, -0.02, 0, a1, 0, w);
  b('roster', 0.2, 2.2, 0.03, 1.42, 2.55, 0.06, '#ffffff', false); b('roster', 1.68, 2.2, 0.03, 2.53, 2.55, 0.06, '#ffffff', false);
  for (let i = 0; i < 8; i++) for (const k of [0, 1]) { const g = 0.55; B.geo('glass', new THREE.BoxGeometry(g, 0.13, 0.008), M4(...P(0.25 + g / 2 + k * (g + 0.03), 1.03 + i * 0.135, 0.05), 0.75), '#b7cccb'); }
  for (const u of [0.2, 0.79, 1.38]) b('iron', u, 0.95, 0.01, u + 0.04, 2.1, 0.09, C.trim); b('gloss', 0.16, 0.92, 0, 1.46, 0.95, 0.1, C.trim);
  b('gloss', 1.72, 0, 0.03, 2.49, 2.08, 0.08, C.door); b('gloss', 1.68, 0, 0.01, 1.73, 2.12, 0.1, '#fffdf6'); b('gloss', 2.48, 0, 0.01, 2.53, 2.12, 0.1, '#fffdf6'); b('metal', 1.8, 1, 0.08, 1.95, 1.03, 0.13, '#d8d8d8');
  furnish(B, P, true);
  b('roster', 0.06, 1.8, 3.39, 1.24, 2.15, 3.42, '#ffffff', false); // prise d'air de la gaine
  Rr('shell', 0.12, w, 0, 0.12, a1 - 0.004, '#8b8375'); L('shell', 0.12, 2.1, 0, 0.12, a0 + 0.004, '#8b8375');
  const wc = (a, z, c) => { L('shell', 2.16, 3.38, a, z, a0 + 0.004, c); K('shell', a0, 1.24, a, z, 3.376, c); Rr('shell', 2.16, 3.38, a, z, 1.236, c); F('shell', a0, 0.62, a, z, 2.164, c); }; wc(0, 1.6, '#a9cdc6'); wc(1.6, 1.65, C.yellow);
  b('hexa', a0, 0, 2.1, 1.24, 0.006, 3.38); b('paint', 0.62, 0, 2.1, 1.24, 0.05, 2.16, C.trim);
  b('gloss', 1.2, 0.05, 1.5, 1.24, 2.0, 2.1, '#dfe6e2'); b('metal', 1.17, 1, 1.56, 1.2, 1.03, 1.68, '#c8ccce'); // porte ouverte
  b('metal', 1.19, 1.05, 2.95, 1.22, 1.9, 2.98, '#c8ccce'); b('metal', 1.0, 1.88, 2.95, 1.22, 1.9, 2.98, '#c8ccce'); B.geo('metal', cyl(0.08, 0.02, 20), M4(...P(1.0, 1.87, 2.965)), '#c8ccce'); B.geo('gloss', cyl(0.13, 0.27, 20, 0.16), M4(...P(0.72, 0.14, 3.2)), '#2f78b7'); B.geo('gloss', cyl(0.17, 0.05, 24), M4(...P(0.3, 0.42, 3.02), 0, 0, 0, 1, 1, 1.15), '#ffffff'); b('metal', 0.055, 1.1, 2.24, 0.065, 1.6, 2.56, '#eef3f5');
  // armoire, placard haut, tiroirs du lit
  b('iron', 0.56, 0.1, 1.765, 0.566, 2.16, 1.775, '#7c6647'); for (const v of [1.72, 1.81]) b('metal', 0.56, 0.95, v, 0.58, 1.15, v + 0.012, '#888888');
  if (!KIT) b('iron', 1.955, 1.88, 3.394, 1.965, 2.47, 3.4, '#7c6647'); for (const v of [2.4, 3.07]) b('iron', 1.634, 0.08, v, 1.64, 0.32, v + 0.01, '#7c6647');
  if (KIT) { // crédence, placard, robinet, plaque, ordinateur sur le bureau
    b('gloss', 0.055, 0.88, 0.14, 0.065, 1.4, 0.7, '#a9cdc6'); b('pale', 0.06, 1.5, 0.12, 0.36, 2.1, 0.82); b('iron', 0.36, 1.53, 0.465, 0.366, 2.07, 0.475, '#7c6647');
    b('metal', 0.36, 0.9, 0.16, 0.39, 1.16, 0.19, '#c8ccce'); b('metal', 0.36, 1.14, 0.16, 0.39, 1.16, 0.34, '#c8ccce'); for (const u of [0.9, 1.18]) B.geo('iron', cyl(0.085, 0.03, 18), M4(...P(u, 0.955, 0.4)), '#4a4d50'); B.geo('metal', cyl(0.1, 0.12, 20), M4(...P(0.9, 1.03, 0.4)), '#c9ced1');
    b('iron', 0.72, 0.43, 0.7, 1.34, 0.44, 0.704, '#8b9194'); b('metal', 1.28, 0.5, 0.7, 1.3, 0.72, 0.72, '#aaaaaa');
    b('metal', 0.2, 0.76, 0.98, 0.46, 0.775, 1.34, '#a9adb0'); B.geo('iron', new THREE.BoxGeometry(0.012, 0.24, 0.36), M4(...P(0.16, 0.89, 1.16), 0, 0, 0.2), '#1d2224'); b('pale', 0.06, 1.5, 0.9, 0.26, 1.53, 1.39); for (let i = 0; i < 9; i++) b('fabric', 0.07, 1.53, 0.93 + i * 0.04, 0.23, 1.72 + rnd() * 0.07, 0.962 + i * 0.04, ['#7b1b1f', '#c9a21d', '#1f3d7a', '#2f6a3c', '#d8d4ca'][i % 5]);
  } else {
  // étagère, livres, ordinateur, lampe
  b('pale', 0.06, 1.5, 0.75 + so, 0.26, 1.53, 1.39 + so); for (let i = 0; i < 11; i++) b('fabric', 0.07, 1.53, 0.8 + so + i * 0.038, 0.23, 1.72 + rnd() * 0.07, 0.832 + so + i * 0.038, ['#7b1b1f', '#c9a21d', '#1f3d7a', '#2f6a3c', '#d8d4ca'][i % 5]); B.geo('gloss', cyl(0.06, 0.12, 16, 0.075), M4(...P(0.16, 1.59, 1.33 + so)), '#b8532f'); shrub(B, ...P(0.16, 1.63, 1.33 + so), 0.32);
  b('metal', 0.62, 0.76, 0.34, 0.98, 0.775, 0.6, '#a9adb0'); B.geo('iron', new THREE.BoxGeometry(0.36, 0.24, 0.012), M4(...P(0.8, 0.89, 0.3), 0.2), '#1d2224'); b('iron', 1.24, 0.76, 0.3, 1.26, 1.1, 0.32, C.dark); B.geo('gloss', cyl(0.09, 0.1, 18, 0.04), M4(...P(1.25, 1.1, 0.33)), C.yellow);
  }
  // ventilateur, attente de climatisation au-dessus de la porte, patères, tapis
  const fan = P(1.62, 2.55, 1.45); B.geo('iron', cyl(0.018, 0.3, 8), M4(fan[0], fan[1] + 0.16, fan[2]), C.dark); B.geo('gloss', cyl(0.1, 0.1, 20), M4(...fan), C.dark); for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(0.42, 0.012, 0.12); g.translate(0.3, 0, 0); g.rotateX(0.16); B.geo('pale', g, M4(...fan, 0, 0.4 + (i * Math.PI) / 2), '#ffffff'); }
  for (let i = 0; i < 4; i++) b('metal', 2.55, 1.6, 0.6 + i * 0.12, 2.595, 1.66, 0.62 + i * 0.12, '#77797b'); b('fabric', 2.54, 0.9, 0.62, 2.59, 1.6, 0.9, '#c94f3d');
  B.geo('gloss', new RoundedBoxGeometry(0.2, 0.27, 0.72, 4, 0.04), M4(...P(2.5, 2.62, 2.35)), '#fbfbf9'); b('iron', 2.4, 2.5, 2.03, 2.44, 2.515, 2.67, '#8b9194'); b('gloss', 2.53, 2.66, 2.7, 2.6, 2.72, 3.78, '#f4f3ee', false);
  b('fabric', 1.35, 0, 0.6, 2.35, 0.012, 1.6, '#d6a35a'); for (let i = 0; i < 4; i++) b('fabric', 1.35, 0.012, 0.68 + i * 0.25, 2.35, 0.014, 0.75 + i * 0.25, '#1f6b57', false);
  b('lamp', 1.3, q - 0.03, 0.8, 1.56, q - 0.003, 1.05, '#ffffff', false); b('lamp', 0.55, 2.6, 2.7, 0.77, 2.63, 2.9, '#ffffff', false);
  return B;
}
