// IKEA HAVBÄCK wall cabinet with a door, white, 40 × 15 × 95 cm (405.349.96). Sizes and the 16 mm door from the IKEA
// product page; construction from the assembly instructions AA-2381780: carcass on a wall rail 35 mm below the top,
// four glass shelves on 16 pins, overlay door on two clip hinges that can go on either side, no handle (the door is
// gripped by its edge). Origin: bottom centre, wall face at z = −d/2.
import * as THREE from 'three';
import { CM, box, joint, shadows } from './common.js';
import { keep, rng } from '../textures.js';

const W = 40, D = 15, H = 95, P = 1.6, DT = 1.6, CD = D - DT; // carcass depth behind the door
let M = null;
function mats() {
  if (M) return M;
  M = {
    white: new THREE.MeshStandardMaterial({ color: 0xf3f3f0, roughness: 0.55 }),
    inside: new THREE.MeshStandardMaterial({ color: 0xe9e9e5, roughness: 0.7 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xd8ece6, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }),
    edge: new THREE.MeshStandardMaterial({ color: 0x9cc2b6, roughness: 0.1, transparent: true, opacity: 0.7 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xbfc1c3, roughness: 0.35, metalness: 0.8 }),
  };
  for (const m of Object.values(M)) keep(m);
  return M;
}

export const havback = {
  id: 'havback-40x15x95', name: 'Szafka wisząca IKEA HAVBÄCK 40 × 15 × 95, biała', wall: true,
  dims: { w: W, d: D, h: H },
  variants: [{ key: 'strona', label: 'Kierunek otwierania drzwiczek', def: 'lewa', opts: [['lewa', 'Zawiasy z lewej'], ['prawa', 'Zawiasy z prawej']] }],
  actions: [{ key: 'drzwi', label: 'Drzwiczki', on: 'Otwórz', off: 'Zamknij' }],
  build({ strona = 'lewa' } = {}) {
    const m = mats(), g = new THREE.Group(), zw = -D / 2, zc = zw + CD / 2;
    // carcass: sides, top, bottom, thin back
    for (const s of [-1, 1]) box(g, P, H, CD, s * (W / 2 - P / 2), H / 2, zc, m.white, { r: 0.1 });
    for (const y of [P / 2, H - P / 2]) box(g, W - 2 * P, P, CD, 0, y, zc, m.white);
    box(g, W - 2 * P, H - 2 * P, 0.3, 0, H / 2, zw + 0.15, m.inside);
    // four glass shelves on pins, equal spacing
    const step = (H - 2 * P) / 5;
    for (let i = 1; i <= 4; i++) {
      const y = P + i * step;
      box(g, W - 2 * P - 0.2, 0.5, CD - 2, 0, y, zc + 0.6, m.glass);
      box(g, W - 2 * P - 0.2, 0.5, 0.05, 0, y, zw + CD - 0.38, m.edge); // visible green glass edge
      for (const s of [-1, 1]) for (const z of [zw + 3, zw + CD - 3]) box(g, 0.6, 0.4, 0.6, s * (W / 2 - P - 0.3), y - 0.45, z, m.metal);
    }
    // overlay door on two hinges: left hinges → opens to the left (dir 1), right → dir −1
    const dir = strona === 'prawa' ? -1 : 1, hx = -dir * W / 2;
    const dj = joint(g, hx, 0, zw + CD, { key: 'drzwi', dir, max: 105 });
    box(dj, W - 0.3, H - 0.3, DT, dir * W / 2, H / 2, DT / 2, m.white, { r: 0.15 });
    for (const y of [12, H - 12]) {                                   // hinge cups + arms inside
      box(dj, 3.5, 5, 1.2, dir * 3, y, -0.6, m.metal, { r: 0.3 });
      box(g, 1.2, 5, 4, -dir * (W / 2 - P - 0.6), y, zw + CD - 2.5, m.metal, { r: 0.2 });
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = o.material !== m.glass && o.material !== m.edge; });
    return g;
  },
};

// Relaxdays bamboo bathroom stool with a shelf, natural, 45 × 51.5 × 34 cm (H × W × D, retailer data; 3.76 kg).
// From the product photo: seat of seven slats across the depth, gently dished (ends higher than the middle), aprons
// under the seat, four tapered legs splayed sideways, slatted shelf low between the legs. Floor-standing.
let BAMBOO = null;
function bambooTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#c4874c'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 90; i++) { // fine fibres along the grain (v)
    const u = (i * 97) % 256, a = 0.05 + ((i * 37) % 10) / 100;
    x.fillStyle = i % 2 ? `rgba(150,95,45,${a})` : `rgba(240,200,140,${a})`; x.fillRect(u, 0, 1 + (i % 3), 512);
  }
  for (const v of [70, 230, 400]) { x.fillStyle = 'rgba(140,90,40,0.35)'; x.fillRect(0, v, 256, 3); x.fillStyle = 'rgba(245,210,150,0.3)'; x.fillRect(0, v + 3, 256, 2); } // nodes
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export const stool = {
  id: 'relaxdays-stolek', name: 'Stołek łazienkowy Relaxdays, bambus, z półką', dims: { w: 51.5, d: 34, h: 45 },
  build() {
    BAMBOO ??= keep(new THREE.MeshStandardMaterial({ map: keep(bambooTexture()), roughness: 0.55 }));
    const m = BAMBOO, g = new THREE.Group(), W2 = 51.5 / 2, D2 = 34 / 2, T = 1.6;
    // seat slats: 7 across the width, dished 1.5 cm in the middle
    const n = 7, gap = 0.8, sw = (51.5 - (n - 1) * gap) / n, sag = u => 1.5 * (1 - (u / W2) ** 2);
    for (let i = 0; i < n; i++) {
      const u = -W2 + sw / 2 + i * (sw + gap), s = box(g, sw, T, 34, u, 45 - T / 2 - sag(u), 0, m, { r: 0.2 });
      s.rotation.z = Math.atan(3 * u / (W2 * W2)); // follows the dish
    }
    // aprons under the seat (front/back and sides)
    for (const s of [-1, 1]) box(g, 42, 5, T, 0, 45 - T - 1.5 - 2.5, s * (D2 - 4), m, { r: 0.1 });
    for (const s of [-1, 1]) box(g, T, 5, 2 * (D2 - 4), s * 21, 45 - T - 1.5 - 2.5, 0, m, { r: 0.1 });
    // legs 3.5 × 3.5, splayed: centre line from x ±21.5 under the seat to ±24 at the foot
    const top = 45 - T - 1.5, ang = Math.atan2(2.5, top), len = Math.hypot(2.5, top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const l = box(g, 3.5, len, 3.5, sx * 22.75, top / 2, sz * (D2 - 4), m, { r: 0.2 }); l.rotation.z = sx * ang;
    }
    // shelf: rails front/back + slats along the width, 12 cm above the floor
    const ys = 12;
    for (const s of [-1, 1]) box(g, 46, 3, T, 0, ys, s * (D2 - 4), m, { r: 0.1 });
    for (let i = 0; i < 9; i++) box(g, 2.4, 1, 2 * (D2 - 4) - T, -20 + i * 5, ys + 1.8, 0, m, { r: 0.15 });
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    return g;
  },
};

// IKEA NÄMMARÖ bench, outdoor, light brown stained acacia (605.103.10, ikea.com/pl/pl/p/naemmaroe-lawa-na-zewnatrz-
// bejca-jasnobrazowa-60510310/): 120 × 40 × 45; transverse slats in a frame, square legs, low end stretchers, diagonal
// braces. The same model as in the living room (salon-3d).
const sRGB = hex => [(hex >> 16 & 255), (hex >> 8 & 255), (hex & 255)];
const clamp255 = v => Math.max(0, Math.min(255, v));
// wood grain with streaks running along u (horizontal in the canvas); box() UVs keep 0.5 m per repeat
function woodTex(base, dark, seed, { amp = 0.5, lines = 60 } = {}) {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const x = cv.getContext('2d'), R = rng(seed), img = x.createImageData(n, n), A = sRGB(base), B = sRGB(dark);
  const row = new Float32Array(n), ph = R() * 10;
  for (let y = 0; y < n; y++) row[y] = 0.5 + 0.5 * Math.sin(y / n * Math.PI * 2 * lines * 0.25 + Math.sin(y * 0.07 + ph) * 2.2);
  for (let k = 0; k < lines; k++) { const y = (R() * n) | 0, w = 1 + R() * 2.5; for (let j = 0; j < w; j++) row[(y + j) % n] = Math.min(1, row[(y + j) % n] + 0.6); }
  for (let y = 0; y < n; y++) for (let xx = 0; xx < n; xx++) {
    const t = Math.min(1, row[(y + Math.round(Math.sin(xx * 0.05 + y * 0.01) * 1.5) + n) % n] * amp + (R() - 0.5) * 0.08);
    const i = (y * n + xx) * 4; for (let c = 0; c < 3; c++) img.data[i + c] = clamp255(A[c] + (B[c] - A[c]) * t); img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return keep(t);
}
let ACACIA = null;
const acaciaMat = () => ACACIA ??= keep(new THREE.MeshStandardMaterial({ map: woodTex(0x8e5a37, 0x603b22, 17, { amp: 0.45, lines: 80 }), roughness: 0.7, envMapIntensity: 0.5 }));
export const nammaro = {
  id: 'nammaro-lawka', name: 'Ława IKEA NÄMMARÖ 120 cm (akacja, bejca jasnobrązowa)',
  dims: { w: 120, d: 40, h: 45 },
  build() {
    const w = acaciaMat(), g = new THREE.Group();
    const L = 4.4, ST = 2.2; // leg section, seat thickness
    // legs at the corners
    for (const x of [-60 + L / 2, 60 - L / 2]) for (const z of [-20 + L / 2, 20 - L / 2]) box(g, L, 45 - ST, L, x, (45 - ST) / 2, z, w, { r: 0.3, along: 'u' });
    // apron rails under the seat (long and short)
    for (const z of [-20 + 1.1, 20 - 1.1]) box(g, 120 - 2 * L, 7, 2.2, 0, 45 - ST - 3.5, z, w, { r: 0.2 });
    for (const x of [-60 + L / 2, 60 - L / 2]) box(g, 2.2, 7, 40 - 2 * L, x, 45 - ST - 3.5, 0, w, { r: 0.2 });
    // seat: perimeter frame + transverse slats with gaps
    box(g, 120, ST, 4.5, 0, 45 - ST / 2, -20 + 2.25, w, { r: 0.4 }); box(g, 120, ST, 4.5, 0, 45 - ST / 2, 20 - 2.25, w, { r: 0.4 });
    box(g, 4.5, ST, 31, -60 + 2.25, 45 - ST / 2, 0, w, { r: 0.4, along: 'u' }); box(g, 4.5, ST, 31, 60 - 2.25, 45 - ST / 2, 0, w, { r: 0.4, along: 'u' });
    const n = 21, span = 120 - 9 - 1, sw = 3.6, step = span / n;
    for (let i = 0; i < n; i++) box(g, sw, ST * 0.9, 31, -span / 2 + step * (i + 0.5), 45 - ST / 2 - 0.1, 0, w, { r: 0.3, along: 'u' });
    // centre beam under the slats, low end stretchers and the diagonal braces between them
    box(g, 120 - 2 * L, 4, 2.4, 0, 45 - ST - 2, 0, w);
    for (const sx of [-1, 1]) {
      const xe = sx * (60 - L / 2);
      box(g, 2.6, 4.4, 40 - 2 * L, xe, 9, 0, w, { r: 0.2 });
      // brace: from the end stretcher (y 9) up to the centre beam ~33 cm in from the end
      const x0 = xe, y0 = 9, x1 = sx * 27, y1 = 45 - ST - 3, len = Math.hypot(x1 - x0, y1 - y0);
      const br = box(g, len, 4.4, 2.4, (x0 + x1) / 2, (y0 + y1) / 2, 0, w, { r: 0.2 });
      br.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    }
    return shadows(g);
  },
};
