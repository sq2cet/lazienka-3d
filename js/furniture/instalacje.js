// Electrical fittings and the electric towel radiator — wall items (origin: bottom centre, wall face at z = −d/2).
// Socket and thermostat sit in the two installation boxes above the basin and the low box by the door (construction
// photos); like the furniture they can be dragged along the walls. Both may sit inside the mirror (cut-outs).
// Radiator: Excellent Horos 96 × 50, matt black, electric set GREX.HO96.SET.BL (retailer data sheet: H 960, W 500,
// collector spacing W2 470, wall distance D 72–80 / D2 57–65 / D3 41–49, heating element below the right collector:
// H2 365, controller Ø ~55 hanging H3 66 below; 400 W, oil filled). Bar grouping (4 × 4 flat bars) from the product photo.
import * as THREE from 'three';
import { CM, box } from './common.js';
import { keep } from '../textures.js';

let M = null;
function mats() {
  if (M) return M;
  M = {
    white: new THREE.MeshStandardMaterial({ color: 0xf7f7f5, roughness: 0.35 }),
    flap: new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, roughness: 0.25, transmission: 0, clearcoat: 0.4 }),
    grey: new THREE.MeshStandardMaterial({ color: 0xd4d5d4, roughness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x101214, roughness: 0.12, metalness: 0.2 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.62, metalness: 0.25 }), // matt black powder coat
    led: new THREE.MeshStandardMaterial({ color: 0x1b5a2c, emissive: 0x39d06a, emissiveIntensity: 0.9 }),
  };
  for (const m of Object.values(M)) keep(m);
  return M;
}
const shadows = g => g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });

// Bathroom socket with a hinged flap (IP44), 8.5 × 8.5 cm frame
export const socket = {
  id: 'gniazdo', name: 'Gniazdko z klapką (IP44)', wall: true, inMirror: true,
  dims: { w: 8.5, d: 2.2, h: 8.5 },
  build() {
    const m = mats(), g = new THREE.Group(), z0 = -1.1;
    box(g, 8.5, 8.5, 0.9, 0, 4.25, z0 + 0.45, m.white, { r: 0.6 });              // frame
    box(g, 6.6, 6.6, 0.5, 0, 4.25, z0 + 1.15, m.grey, { r: 0.4 });               // insert
    // flap closed over the socket, slightly domed, with a lift tab at the bottom
    box(g, 6.4, 6.2, 0.6, 0, 4.45, z0 + 1.7, m.flap, { r: 0.5 });
    box(g, 2.2, 0.5, 0.5, 0, 1.35, z0 + 1.9, m.flap, { r: 0.2 });
    box(g, 6.6, 0.5, 0.6, 0, 7.6, z0 + 1.6, m.white, { r: 0.2 });                // hinge strip
    shadows(g); return g;
  },
};

// Underfloor-heating thermostat: square frame, black glass touch face with a display (set temperature)
function displayTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#0d0f11'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#9fd7ff'; x.font = 'bold 64px system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('22.5°', 128, 120);
  x.font = '22px system-ui, sans-serif'; x.fillStyle = '#6fa8cf'; x.fillText('PODŁOGA', 128, 156);
  x.strokeStyle = '#7a8a96'; x.lineWidth = 4;
  for (const [cx, s] of [[64, '−'], [128, '⏻'], [192, '+']]) { x.beginPath(); x.arc(cx, 212, 18, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#8fa2b0'; x.font = '24px system-ui'; x.fillText(s, cx, 221); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let DISP = null;
export const thermostat = {
  id: 'termostat', name: 'Termostat ogrzewania podłogowego', wall: true, inMirror: true,
  dims: { w: 8.5, d: 1.8, h: 8.5 },
  build() {
    const m = mats(), g = new THREE.Group(), z0 = -0.9;
    box(g, 8.5, 8.5, 0.9, 0, 4.25, z0 + 0.45, m.white, { r: 0.6 });
    box(g, 6.8, 6.8, 0.8, 0, 4.25, z0 + 1.25, m.glass, { r: 0.3 });
    DISP ??= keep(displayTexture());
    const face = new THREE.Mesh(new THREE.PlaneGeometry(6.4 * CM, 6.4 * CM), keep(new THREE.MeshStandardMaterial({ map: DISP, roughness: 0.15, emissive: 0xffffff, emissiveMap: DISP, emissiveIntensity: 0.35 })));
    face.position.set(0, 4.25 * CM, (z0 + 1.66) * CM); g.add(face);
    shadows(g); face.castShadow = false; return g;
  },
};

// Excellent Horos 96 × 50, electric (matt black)
const RW = 50, RH = 96, C = 3, SPAN = 47; // width, height, collector section, collector spacing (W2)
export const radiator = {
  id: 'horos-96x50', name: 'Grzejnik elektryczny Excellent Horos 96 × 50, czarny mat', wall: true,
  dims: { w: RW + 3, d: 8, h: RH },
  // the body; the controller hangs 6.6 cm below the right collector
  collide: [{ x: 0, z: 0, w: RW + 3, d: 8, y0: -6.6, y1: RH }],
  build() {
    const m = mats(), g = new THREE.Group(), zw = -4, zc = zw + 6.1; // wall face, collector axis (D2)
    for (const s of [-1, 1]) {
      box(g, C, RH, C, s * SPAN / 2, RH / 2, zc, m.black, { r: 0.25 });                                        // collectors
      for (const y of [12, RH - 12]) box(g, 2, 2, zc - zw - C / 2, s * SPAN / 2, y, (zw + zc - C / 2) / 2, m.black, { r: 0.2 }); // wall brackets
    }
    // 16 flat bars in four groups of four, front flush with the collectors
    const bh = 2.5, pitch = 4.2, gstep = 23.8;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const top = RH - 2 - i * gstep - j * pitch;
      box(g, SPAN - C, bh, 1.1, 0, top - bh / 2, zc + C / 2 - 0.55, m.black, { r: 0.15 });
    }
    // heating element controller under the right collector: neck + round knob (face to the side), status LED
    const x = SPAN / 2;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(1 * CM, 1 * CM, 1.3 * CM, 20), m.black); neck.position.set(x * CM, -0.65 * CM, zc * CM); g.add(neck);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(2.75 * CM, 2.75 * CM, 4.2 * CM, 40), m.black);
    knob.rotation.z = Math.PI / 2; knob.position.set((x + 0.4) * CM, -3.85 * CM, zc * CM); g.add(knob);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2 * CM, 0.12 * CM, 8, 40), m.dark); ring.rotation.y = Math.PI / 2; ring.position.set((x + 2.52) * CM, -3.85 * CM, zc * CM); g.add(ring);
    const led = new THREE.Mesh(new THREE.CircleGeometry(0.25 * CM, 12), m.led); led.rotation.y = Math.PI / 2; led.position.set((x + 2.52) * CM, -2.6 * CM, zc * CM); g.add(led);
    // power cable: from the knob down and back to the wall
    const cv = new THREE.CatmullRomCurve3([[x + 0.4, -6.4, zc], [x - 0.5, -11, zc - 0.5], [x - 2, -16, zw + 0.5], [x - 3, -20, zw + 0.4]].map(p => new THREE.Vector3(...p).multiplyScalar(CM)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.3 * CM, 8), m.dark));
    shadows(g); return g;
  },
};

// IKEA BROGRUND hook, stainless steel (20524677; 3 × 4 × 7 cm, sold in pairs): brushed stadium-shaped plate on a dark
// adhesive pad, a strip bent down and out into a U that rises again at the front.
let STEEL = null;
// Towel hung on the hook by its loop (variant): a 50 × 100 cm hand towel bunched into soft folds, ~90 cm long.
// 'gulvial' = IKEA GULVIAL hand towel 50 × 100, turquoise (606.245.33; colour sampled from IKEA's product photo).
const TOWELS = { gulvial: 0x7d9e91, bordowy: 0x6a1d2a, zielony: 0x9ccc5c, bialy: 0xf1efe8, szary: 0x8c8e8e };
const TL = 90, TW = 14; // hanging length, half-width at the bottom
let TERRY = null; const TMAT = {};
function terryTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#e4e4e4'; x.fillRect(0, 0, 256, 512);
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); // deterministic loops
  for (let i = 0; i < 9000; i++) { const v = 160 + rnd() * 95 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * 256, rnd() * 512, 2, 2); }
  for (const v of [18, 470]) { x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(0, v, 256, 24); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(0, v + 4, 256, 2); x.fillRect(0, v + 18, 256, 2); } // woven borders
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return keep(t);
}
function towel(zw, colour) {
  TERRY ??= terryTexture();
  TMAT[colour] ??= keep(new THREE.MeshStandardMaterial({ color: TOWELS[colour], map: TERRY, bumpMap: TERRY, bumpScale: 2, roughness: 0.95, side: THREE.DoubleSide }));
  const nu = 24, nv = 44, geo = new THREE.PlaneGeometry(1, 1, nu, nv), p = geo.attributes.position, uv = geo.attributes.uv;
  const sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i);                               // v: 0 at the hook, 1 at the hem
    const hw = 2.5 + (TW - 2.5) * sm(0, 0.3, v);                            // gathered at the loop, spreading down
    // vertical folds, always in front of the wall (the troughs touch the tiles, never go into them)
    const fold = (1.4 + 1.2 * v) * (0.5 + 0.5 * Math.sin(u * Math.PI * 6 + v * 1.5)) * sm(0, 0.25, v);
    const bulge = 1.8 * Math.sin(Math.PI * Math.min(1, v * 1.3)) * (1 - Math.abs(u - 0.5));
    p.setXYZ(i, (u - 0.5) * 2 * hw * CM, (0.6 - v * TL) * CM, (zw + 0.5 + bulge + fold + 1.2 * (1 - v)) * CM);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, TMAT[colour]); m.castShadow = m.receiveShadow = true; return m;
}
export const hook = {
  id: 'brogrund-hak', name: 'Haczyk IKEA BROGRUND, stal nierdzewna', wall: true,
  dims: { w: 3, d: 4, h: 7 },
  variants: [{ key: 'recznik', label: 'Ręcznik', def: 'brak', opts: [['brak', 'Bez'], ['gulvial', 'IKEA GULVIAL turkusowy'], ['bordowy', 'Bordowy'], ['zielony', 'Zielony'], ['bialy', 'Biały'], ['szary', 'Szary']] }],
  // with a towel the hook also guards the space the towel hangs in
  collide: l => (l.recznik && l.recznik !== 'brak')
    ? [{ x: 0, z: 0, w: 3, d: 4, y0: 0, y1: 7 }, { x: 0, z: 0, w: 2 * TW, d: 4, y0: -TL + 1, y1: 0 }]
    : [{ x: 0, z: 0, w: 3, d: 4, y0: 0, y1: 7 }],
  build({ recznik = 'brak' } = {}) {
    STEEL ??= keep(new THREE.MeshStandardMaterial({ color: 0xc4c6c8, roughness: 0.32, metalness: 0.9 }));
    const g = new THREE.Group(), zw = -2, m = mats();
    const stadium = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - r); s.absarc(0, h - r, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };
    const plate = (w, h, t, mat, z, y0) => {
      const geo = new THREE.ExtrudeGeometry(stadium(w, h, w / 2), { depth: t, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 16 });
      geo.scale(CM, CM, CM); const o = new THREE.Mesh(geo, mat); o.position.set(0, y0 * CM, z * CM); g.add(o);
    };
    plate(2.8, 4.6, 0.2, m.dark, zw, 2.3);         // adhesive pad
    plate(3, 4.9, 0.3, STEEL, zw + 0.25, 2.1);     // brushed plate
    // bent strip: from the plate bottom down, round the U and up to the tip
    const pts = [[3.2, 0.5], [1.4, 0.9], [0.5, 1.7], [0.35, 2.6], [0.9, 3.4], [2.0, 3.75], [2.8, 3.8]].map(([y, z]) => new THREE.Vector3(0, y, zw + z));
    const cv = new THREE.CatmullRomCurve3(pts), n = 18;
    for (let i = 0; i < n; i++) {
      const a = cv.getPoint(i / n), b = cv.getPoint((i + 1) / n), len = a.distanceTo(b), w = 2.5 - 0.4 * (i / n);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(w * CM, (len + 0.05) * CM, 0.45 * CM), STEEL);
      seg.position.set(0, (a.y + b.y) / 2 * CM, (a.z + b.z) / 2 * CM);
      seg.rotation.x = Math.atan2(b.z - a.z, b.y - a.y); g.add(seg);
    }
    shadows(g);
    if (TOWELS[recznik]) g.add(towel(zw, recznik));
    return g;
  },
};
