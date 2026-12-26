// IKEA HAVBÄCK wall cabinet with a door, white, 40 × 15 × 95 cm (405.349.96). Sizes and the 16 mm door from the IKEA
// product page; construction from the assembly instructions AA-2381780: carcass on a wall rail 35 mm below the top,
// four glass shelves on 16 pins, overlay door on two clip hinges that can go on either side, no handle (the door is
// gripped by its edge). Origin: bottom centre, wall face at z = −d/2.
import * as THREE from 'three';
import { CM, box, joint } from './common.js';
import { keep } from '../textures.js';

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
  variants: [{ key: 'strona', label: 'Zawiasy', def: 'lewa', opts: [['lewa', 'Z lewej'], ['prawa', 'Z prawej']] }],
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
