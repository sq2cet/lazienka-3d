// Textures: furniture wood generated procedurally pixel by pixel (growth rings/cathedrals, fibres, pores, micro-bevels;
// colour + relief (bump) + roughness maps) and floor-panel tiles loaded from assets/podlogi.
// Also helpers that free GPU resources when models are rebuilt.
import * as THREE from 'three';

// Marks a material/texture as shared, so disposeTree will not free it.
export function keep(x) { x.userData.keep = true; return x; }
// Frees a subtree's geometries, materials and textures (before removing it from the scene) and light shadow maps.
// Skips resources marked with keep(); also takes the original materials stashed in userData.mat0 (section view).
export function disposeTree(root) {
  const mats = new Set();
  root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    for (const m of [o.material, o.userData.mat0].flat()) if (m) mats.add(m);
    if (o.isLight) o.dispose?.();
    o.userData.dispose?.(); // own GPU resources, e.g. a mirror's render target
  });
  for (const m of mats) {
    if (m.userData.keep) continue;
    for (const v of Object.values(m)) if (v?.isTexture && !v.userData.keep) v.dispose();
    m.dispose();
  }
}

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 2D value noise; periodic with (px, py) in grid units, for seamless textures
function makeNoise(seed) {
  const R = rng(seed), vals = new Float32Array(256), perm = new Uint8Array(512);
  for (let i = 0; i < 256; i++) { vals[i] = R(); perm[i] = i; }
  for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const h = (i, j) => vals[perm[perm[i & 255] + (j & 255)]];
  return (x, y, px = 0, py = 0) => {
    let xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    let x1 = xi + 1, y1 = yi + 1;
    if (px) { xi = ((xi % px) + px) % px; x1 = ((x1 % px) + px) % px; }
    if (py) { yi = ((yi % py) + py) % py; y1 = ((y1 % py) + py) % py; }
    const a = h(xi, yi), b = h(x1, yi), c = h(xi, y1), d = h(x1, y1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
const fbm = (n, x, y, oct = 4, px = 0, py = 0) => {
  let s = 0, a = 0.5, f = 1, t = 0;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f, px * f, py * f); t += a; a *= 0.5; f *= 2; }
  return s / t;
};

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
let maxAniso = 8;
export function setAniso(a) { maxAniso = a; }
function tex(cv, srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- tiles (floor and walls) ----------
// Textures built from the manufacturers' product photos (one tile face each, ref/build_plytki.py): a 2 × 2 block of tiles
// with 2 mm grout, faces rotated/mirrored for variety. <id>.jpg colour, <id>-b.jpg relief (grout recessed), <id>-t.jpg thumbnail.
// size = texture block in cm (2 × (tile + grout)).
export const FLOORS = [
  { id: 'paradyz-u101-grys', name: 'U101 Grys', line: 'Paradyż', code: 'gres szkliwiony mat', tile: '60 × 60 cm', size: [120.4, 120.4], rough: 0.8 },
];
export const WALL_TILES = [
  { id: 'naos-bianco-mat', name: 'Carrara Naos', line: 'Halcon', code: 'gres mat, rektyfikowany', tile: '60 × 120 cm, pionowo', size: [120.4, 240.4], rough: 0.55 },
];

const cache = {};
export function floorThumb(id) { return `assets/plytki/${id}-t.jpg`; }
// Repeat in cm for floors (plan UVs in cm) or metres for walls (wall shape UVs in m): pass unit = 1 or 100.
function tileTexture(f, unit) {
  const key = f.id + unit; if (cache[key]) return cache[key];
  const ld = new THREE.TextureLoader();
  const map = ld.load(`assets/plytki/${f.id}.jpg`), bump = ld.load(`assets/plytki/${f.id}-b.jpg`);
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; t.repeat.set(unit / f.size[0], unit / f.size[1]); }
  return (cache[key] = { map: keep(map), bump: keep(bump), rough: f.rough });
}
export const floorTexture = id => tileTexture(FLOORS.find(x => x.id === id) || FLOORS[0], 1);
export const wallTileTexture = id => tileTexture(WALL_TILES.find(x => x.id === id) || WALL_TILES[0], 100);

// ---------- black-stained oak (furniture) ----------
// 50 cm seamless tile; grain along the v axis (vertical on the canvas). Pores are lighter (wax/wear).
let oak = null;
export function blackOak() {
  if (oak) return oak;
  const px = 1024, ppc = px / 50, n = makeNoise(42), n2 = makeNoise(43), n3 = makeNoise(44);
  const cC = canvas(px), cB = canvas(px), cR = canvas(px);
  const iC = cC.getContext('2d').createImageData(px, px), iB = cB.getContext('2d').createImageData(px, px), iR = cR.getContext('2d').createImageData(px, px);
  const K = 34; // number of rings per tile (integer = seamless)
  for (let y = 0; y < px; y++) {
    const v = y / px;
    for (let x = 0; x < px; x++) {
      const u = x / px;
      const warp = fbm(n, u * 4, v * 2, 4, 4, 2) * 2.2 + fbm(n3, u * 2, v * 1, 2, 2, 1) * 1.5;
      const r = u * K + warp * 3.2;
      const f = r - Math.floor(r);
      const late = sstep(0.55, 0.85, f) * (1 - sstep(0.92, 1, f));
      const fiber = n2(u * 90, v * 6, 90, 6) - 0.5;
      const pore = Math.max(0, n2(u * 420 + 7, v * 44 + 3, 420, 44) - 0.84) * 6.25;  // fine pore streaks along the grain
      const ray = Math.max(0, n3(u * 30, v * 120, 30, 120) - 0.9) * 10;          // oak medullary rays
      const patch = fbm(n3, u * 3, v * 3, 3, 3, 3);
      let l = 14 + late * -5 + fiber * 5 + patch * 6 + pore * 16 + ray * 5;
      const i = (y * px + x) * 4;
      iC.data[i] = l * 1.18; iC.data[i + 1] = l * 0.98; iC.data[i + 2] = l * 0.82; iC.data[i + 3] = 255;
      const b = 0.62 - pore * 0.5 - late * 0.1 + fiber * 0.12 + ray * 0.08;
      iB.data[i] = iB.data[i + 1] = iB.data[i + 2] = Math.max(0, Math.min(1, b)) * 255; iB.data[i + 3] = 255;
      const rr = 0.8 + pore * 0.2 + late * 0.04 + (patch - 0.5) * 0.08; // matte (stain without lacquer)
      iR.data[i] = iR.data[i + 1] = iR.data[i + 2] = Math.max(0, Math.min(1, rr)) * 255; iR.data[i + 3] = 255;
    }
  }
  cC.getContext('2d').putImageData(iC, 0, 0); cB.getContext('2d').putImageData(iB, 0, 0); cR.getContext('2d').putImageData(iR, 0, 0);
  return (oak = { map: keep(tex(cC)), bump: keep(tex(cB, false)), rough: keep(tex(cR, false)) });
}
