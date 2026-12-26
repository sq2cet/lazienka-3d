// Bathroom fixtures: wall-hung WC on a tiled frame box, linear shower drain.
import * as THREE from 'three';
import { CM, shadows } from './common.js';
import { wallTileTexture, keep } from '../textures.js';
import { ROOM } from '../config.js';

// ---------- shared materials ----------
let M = null;
function mats() {
  if (M) return M;
  const t = wallTileTexture(ROOM.finish?.wallTile);
  M = {
    // box-in clad with the same wall tiles; UVs in metres (see tiledBox)
    tile: new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 1.2, roughness: t.rough, envMapIntensity: 0.6 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xf7f7f5, roughness: 0.14, clearcoat: 0.7, clearcoatRoughness: 0.08 }),
    seat: new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, roughness: 0.22, clearcoat: 0.4 }),
    gap: new THREE.MeshStandardMaterial({ color: 0x9a9a98, roughness: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xc4c6c8, roughness: 0.32, metalness: 1 }),
    plate: new THREE.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.25, clearcoat: 0.5, clearcoatRoughness: 0.15 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8eaec, roughness: 0.08, metalness: 1 }),
    grate: new THREE.MeshStandardMaterial({ map: grateTexture(), color: 0xffffff, roughness: 0.35, metalness: 0.9 }),
  };
  for (const m of Object.values(M)) keep(m);
  return M;
}

// Box in cm whose UVs are in metres on every face, starting at the face's lower-left corner — tiles keep their real size
// and the box edges fall on tile joints (box width 60 = one tile).
function tiledBox(w, h, d, mat) {
  const g = new THREE.BoxGeometry(w * CM, h * CM, d * CM), uv = g.attributes.uv;
  const size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; // groups: +x, -x, +y, -y, +z, -z
  g.groups.forEach((gr, gi) => {
    const [su, sv] = size[gi];
    for (let v = gi * 4; v < gi * 4 + 4; v++) uv.setXY(v, uv.getX(v) * su * CM, uv.getY(v) * sv * CM);
  });
  uv.needsUpdate = true;
  return new THREE.Mesh(g, mat);
}

// Plan outline of the bowl (cm): rear edge on the box face (z = 0), front tip at z = L; x across.
function bowlShape(W, L, inset = 0) {
  const hw = W / 2 - inset, r = 4, zc = L * 0.42, b = L - zc - inset;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, inset); s.lineTo(hw - r, inset); s.quadraticCurveTo(hw, inset, hw, inset + r);
  s.lineTo(hw, zc);
  s.absellipse(0, zc, hw, b, 0, Math.PI, false); // front half-ellipse
  s.lineTo(-hw, inset + r); s.quadraticCurveTo(-hw, inset, -hw + r, inset);
  return s;
}
// Extrude a plan outline upwards from y0 to y1 (cm) with rounded edges. shapeFn(inset) gives the outline in plan (x, z);
// it is inset by the bevel so the finished solid keeps the outline's size. Rotations only (no mirroring), so faces stay
// outward: rotateX(−90°) turns the extrusion upwards and shape y into −z, rotateY(180°) brings it back to +z (outline is
// symmetric in x).
function slab(shapeFn, y0, y1, mat, bevel = 1.5) {
  const h = Math.max(0.2, y1 - y0 - 2 * bevel);
  const g = new THREE.ExtrudeGeometry(shapeFn(bevel), { depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 40 });
  g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); g.scale(CM, CM, CM);
  const m = new THREE.Mesh(g, mat); m.position.y = (y0 + bevel) * CM; return m;
}

// ---------- Geberit AquaClean Alba on a Duofix Sigma frame (112 cm) ----------
// Bowl 146.350.01.1: 37.5 W × 56.5 D, 40.5 H (Geberit product sheet). Rim at ~41 cm, lid top ~45.5 (typical mounting).
// Frame box-in only around the frame (owner): 60 W × 120 H (one Naos tile) × 20 D, clad with the wall tiles.
// Flush plate Sigma30 white / gloss chrome / white (115.883.KJ.1): 24.6 × 16.4 × 1.2 cm, front actuation; centre ~100 cm
// above the floor (assumed, typical for the 112 cm frame).
const BOX = { w: 60, h: 120, d: 20 }, BOWL = { w: 37.5, d: 56.5 }, PLATE = { w: 24.6, h: 16.4, t: 1.2, y: 100 };
const RIM = 41, LID = 45.5, REAR_BOTTOM = 12, FRONT_BOTTOM = 24;
export const wc = {
  id: 'geberit-alba',
  name: 'WC Geberit AquaClean Alba + stelaż Sigma, przycisk Sigma30',
  dims: { w: BOX.w, d: BOX.d + BOWL.d, h: BOX.h },
  collide: [
    { x: 0, z: -(BOX.d + BOWL.d) / 2 + BOX.d / 2, w: BOX.w, d: BOX.d, y0: 0, y1: BOX.h },
    { x: 0, z: -(BOX.d + BOWL.d) / 2 + BOX.d + BOWL.d / 2, w: BOWL.w, d: BOWL.d, y0: REAR_BOTTOM, y1: LID },
  ],
  build() {
    const m = mats(), g = new THREE.Group(), D = BOX.d + BOWL.d, back = -D / 2, face = back + BOX.d;
    // tiled box-in
    const bx = tiledBox(BOX.w, BOX.h, BOX.d, m.tile); bx.position.set(0, BOX.h / 2 * CM, (back + BOX.d / 2) * CM); g.add(bx);
    // flush plate Sigma30 on the box front
    const p = new THREE.Group(); p.position.set(0, PLATE.y * CM, face * CM); g.add(p); sigma30(p, m);
    // bowl: group whose origin is on the box face, plan z pointing into the room
    const b = new THREE.Group(); b.position.z = face * CM; g.add(b);
    // lower rear part (wall mount neck), main body, seat, lid, rear design cover
    b.add(slab(i => bowlShape(BOWL.w - 4, 30, i), REAR_BOTTOM, FRONT_BOTTOM + 4, m.ceramic, 3));
    b.add(slab(i => bowlShape(BOWL.w, BOWL.d, i), FRONT_BOTTOM, RIM, m.ceramic, 3));
    b.add(slab(i => bowlShape(BOWL.w, BOWL.d, 0.6 + i), RIM, RIM + 0.4, m.gap, 0));       // dark joint under the seat
    b.add(slab(i => bowlShape(BOWL.w, BOWL.d, 0.4 + i), RIM + 0.4, RIM + 2.2, m.seat, 0.6));
    const lid = slab(i => bowlShape(BOWL.w, BOWL.d - 8, 0.6 + i), RIM + 2.2, LID, m.seat, 1); lid.position.z = 8 * CM; b.add(lid);
    const cover = i => { const s = new THREE.Shape(), x = BOWL.w / 2 - 1 - i; s.moveTo(-x, i); s.lineTo(x, i); s.lineTo(x, 8 - i); s.lineTo(-x, 8 - i); s.lineTo(-x, i); return s; };
    b.add(slab(cover, RIM, LID + 0.3, m.ceramic, 1.2)); // rear design cover (electronics of the shower toilet)
    return shadows(g);
  },
};

// Sigma30: rounded white plate, two rectangular buttons (small = part flush on the left, large = full flush on the right)
// set in a little proud, and the thin gloss-chrome strip running across the whole plate at mid-height. Origin = plate
// centre on the wall face, +z out of the wall.
function sigma30(parent, m) {
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const ext = (shape, t, mat, bev = 0.15) => { const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, bev); g.scale(CM, CM, CM); return new THREE.Mesh(g, mat); };
  parent.add(ext(rr(PLATE.w - 0.3, PLATE.h - 0.3, 1), PLATE.t - 0.5, m.plate));
  // buttons: 6.2 and 12.6 cm wide, 9.6 cm high, 0.6 cm gap
  const by = 9.6, bt = 0.25, z = (PLATE.t - 0.2) * CM;
  for (const [cx, bw] of [[-5.2, 6.2], [4.3, 12.6]]) {
    const b = ext(rr(bw - 0.2, by - 0.2, 0.4), bt, m.plate, 0.1); b.position.set(cx * CM, 0, z); parent.add(b);
    const gap = ext(rr(bw + 0.3, by + 0.3, 0.5), 0.02, m.gap, 0); gap.position.set(cx * CM, 0, z - 0.02 * CM); parent.add(gap);
  }
  const strip = new THREE.Mesh(new THREE.BoxGeometry((PLATE.w - 0.6) * CM, 0.35 * CM, 0.1 * CM), m.chrome);
  strip.position.z = z + (bt + 0.25) * CM; parent.add(strip);
}

// ---------- linear drain 90 cm ----------
// Stainless steel channel with a slotted grate, flush with the tiles: 90 × 8 cm.
export const drain = {
  id: 'odplyw-liniowy-90',
  name: 'Odpływ liniowy 90 cm',
  dims: { w: 90, d: 8, h: 1 },
  build() {
    const m = mats(), g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(90 * CM, 0.3 * CM, 8 * CM), m.steel); frame.position.y = 0.15 * CM; g.add(frame);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(87 * CM, 5.6 * CM), m.grate); gr.rotation.x = -Math.PI / 2; gr.position.y = 0.32 * CM; g.add(gr);
    g.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
    return g;
  },
};

// Slotted grate: rows of short slots on brushed steel (texture spans the whole 87 × 5.6 cm grate)
function grateTexture() {
  const W = 2048, H = 132, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#bfc1c3'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`; x.fillRect(0, Math.random() * H, W, 1); } // brushed
  x.fillStyle = '#2a2b2c';
  const sw = 40, sh = 10, gx = 14;
  for (let row = 0; row < 4; row++) for (let u = (row % 2) * (sw + gx) / 2 + 10; u < W - sw - 10; u += sw + gx) x.fillRect(u, 18 + row * 26, sw, sh);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
