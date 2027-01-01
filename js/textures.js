// Textures: floor and wall tiles loaded from assets/plytki (colour + relief maps, cached per tile and unit), a seeded
// random generator, and helpers that free GPU resources when models are rebuilt.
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

let maxAniso = 8;
export function setAniso(a) { maxAniso = a; }

// ---------- tiles (floor and walls) ----------
// Textures built from the manufacturers' product photos (one tile face each, ref/build_plytki.py): a 2 × 2 block of tiles
// with 2 mm grout, faces rotated/mirrored for variety. <id>.jpg colour, <id>-b.jpg relief (grout recessed), <id>-t.jpg thumbnail.
// size = texture block in cm (2 × (tile + grout)). The first entry of each list is the default.
export const FLOORS = [
  { id: 'gare-du-nord-grey', name: 'Gare du Nord Grey', line: 'Dado Ceramica', code: 'gres mat, imitacja betonu, R10', tile: '60 × 60 cm', size: [120.4, 120.4], rough: 0.8 },
  { id: 'paradyz-u101-grys', name: 'U101 Grys', line: 'Paradyż', code: 'gres szkliwiony mat', tile: '60 × 60 cm', size: [120.4, 120.4], rough: 0.8 },
];
export const WALL_TILES = [
  { id: 'medley-white-minimal', name: 'Medley White Minimal', line: 'Ergon', code: 'gres, lastryko, rektyfikowany', tile: '60 × 60 cm', size: [120.4, 120.4], rough: 0.5 },
  { id: 'naos-bianco-mat', name: 'Carrara Naos', line: 'Halcon', code: 'gres mat, rektyfikowany', tile: '60 × 120 cm, pionowo', size: [120.4, 240.4], rough: 0.55 },
];

// Shower zone (floor strip and the controls wall). Planks run along v (toward the wall on the floor, up the wall).
// Straight planks 19.7 × 119.5 (carrea.pl size, sold as ~20 × 120), 1/3 stagger, 2 mm grout: 6 columns, starting from the window corner.
// Chevron 11 × 54 (rejected by the owner, kept as an option): tiles at 30° with vertical end cuts, 3 mm grout, a full
// chevron × 8 rows, "^" along +v; centre: seam in the middle of the zone.
export const SHOWER_TILES = [
  { id: 'mimesis-miele-20x120', name: 'Mimesis Miele', line: 'Emil Ceramica', code: 'gres drewnopodobny, rektyfikowany, R10', tile: '19,7 × 119,5 cm, deski proste', size: [119.4, 119.7], rough: 0.7 },
  { id: 'mimesis-chevron-miele', centre: true, name: 'Mimesis Chevron Miele', line: 'Emil Ceramica', code: 'gres, drewnopodobna, R10', tile: '11 × 54 cm, jodełka francuska', size: [93.73, 103.46], rough: 0.7 },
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
export const showerTexture = id => { const f = SHOWER_TILES.find(x => x.id === id) || SHOWER_TILES[0]; return { ...tileTexture(f, 1), centre: !!f.centre, size: f.size }; }; // UVs in cm
export const wallTileTexture = id => tileTexture(WALL_TILES.find(x => x.id === id) || WALL_TILES[0], 100);
