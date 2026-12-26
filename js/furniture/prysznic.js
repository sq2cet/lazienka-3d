// Hansgrohe Crometta S / Designa concealed thermostatic shower set 88002361 (chrome) — one wall item.
// Parts and dimensions from the retailer's set page and the part drawings:
//  - Ecostat S trim 15758000: round plate Ø 150 × 16 mm; temperature knob (top) Ø 30, shut-off/diverter handle
//    (bottom) Ø 45, 57 mm tall grip, axes 74 mm apart, projection 52–80 mm; iBox universal body hidden in the wall
//  - Crometta S 240 overhead shower 26724000: Ø 240, 60 mm high with the ball joint
//  - shower arm 27413000: 389 mm, rosette Ø 80 × 20, 53 mm drop to the head joint
//  - Pulsify S 105 hand shower + holder set 24307000: head Ø 105, holder 53 × 50 mm tilted 15°, hose 125 cm
//  - FixFit S wall outlet 26453000: Ø 61 × 38
// Heights (mixer ~110 cm, arm ~220 cm) are a typical installation, not from a drawing.
// Working: the lower handle (click it, or the panel) switches overhead / hand shower / off; water is animated streaks.
import * as THREE from 'three';
import { CM } from './common.js';
import { keep } from '../textures.js';

const D = 50, ZW = -D / 2;                       // item depth (the arm reaches ~ 39 cm + the head), wall face
const MIX = 110, FIX = 94, ARM = 222, HOLD = { x: -24, y: 118 };
let M = null;
function mats() {
  if (M) return M;
  M = {
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8eaec, roughness: 0.07, metalness: 1 }),
    face: new THREE.MeshStandardMaterial({ map: nozzleTexture(), roughness: 0.35 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.3 }),
    hose: new THREE.MeshStandardMaterial({ color: 0xcfd2d4, roughness: 0.25, metalness: 0.85 }),
    mark: new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.4 }),
    water: new THREE.LineBasicMaterial({ color: 0xa9d2ea, transparent: true, opacity: 0.85, depthWrite: false }),
  };
  for (const m of Object.values(M)) keep(m);
  return M;
}
// shower face: white with rings of grey nozzles
function nozzleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#f3f3f1'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#9aa0a4';
  for (let r = 40; r < 236; r += 26) { const n = Math.round(2 * Math.PI * r / 26); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r; x.beginPath(); x.arc(256 + r * Math.cos(a), 256 + r * Math.sin(a), 4.2, 0, Math.PI * 2); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return keep(t);
}
const V = (x, y, z) => new THREE.Vector3(x * CM, y * CM, z * CM);
function cyl(parent, r0, r1, len, mat, seg = 40) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0 * CM, r1 * CM, len * CM, seg), mat); parent.add(m); return m; }
// cylinder whose axis points out of the wall (+z), starting at z
function outCyl(parent, r, z, len, x, y, mat, r1 = r) { const m = cyl(parent, r1, r, len, mat); m.rotation.x = Math.PI / 2; m.position.copy(V(x, y, z + len / 2)); return m; }

// Water: line-segment streaks, each drop flying along a ballistic path until it reaches the floor
function waterJet(n) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 6), 3));
  const lines = new THREE.LineSegments(geo, mats().water); lines.frustumCulled = false; lines.visible = false;
  const drops = Array.from({ length: n }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), live: false }));
  return { lines, drops, flow: 0 };
}
const G = -9.81;
function stepJet(j, dt, emit, floorY) {
  const pos = j.lines.geometry.attributes.position.array;
  let k = 0;
  for (const d of j.drops) {
    if (!d.live && j.flow > 0 && Math.random() < j.flow * 0.6) { emit(d); d.live = true; }
    if (d.live) {
      d.v.y += G * dt; d.p.addScaledVector(d.v, dt);
      if (d.p.y < floorY) d.live = false;
    }
    const s = d.live ? 0.028 : 0; // streak length (s)
    pos[k++] = d.p.x; pos[k++] = d.p.y; pos[k++] = d.p.z;
    pos[k++] = d.p.x - d.v.x * s; pos[k++] = d.p.y - d.v.y * s; pos[k++] = d.p.z - d.v.z * s;
  }
  j.lines.geometry.attributes.position.needsUpdate = true;
}

export const shower = {
  id: 'hansgrohe-88002361', name: 'Zestaw prysznicowy Hansgrohe Crometta S 240 / Ecostat S (podtynkowy)', wall: true,
  dims: { w: 34, d: D, h: ARM + 4 },
  // thin solids along the wall (mixer, outlet, holder) and the overhead shower; the space under the head stays free
  collide: [
    { x: -6, z: ZW + 4.5, w: 34, d: 9, y0: FIX - 4, y1: MIX + 8 },
    { x: 0, z: ZW + 26, w: 24, d: 52, y0: ARM - 14, y1: ARM + 4 },
  ],
  presses: [{ key: 'deszczownica', label: 'Deszczownica' }, { key: 'reczna', label: 'Słuchawka' }, { key: 'stop', label: 'Zakręć' }],
  build() {
    const m = mats(), g = new THREE.Group();
    // Ecostat S: plate, temperature knob above, shut-off/diverter handle below (clickable)
    const pl = outCyl(g, 7.5, ZW, 1.6, 0, MIX, m.chrome, 7.3); pl.geometry = new THREE.CylinderGeometry(7.3 * CM, 7.5 * CM, 1.6 * CM, 64);
    outCyl(g, 1.5, ZW + 1.6, 3.6, 0, MIX + 3.7, m.chrome);
    for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.25 * CM, 0.2 * CM, 3 * CM), m.chrome); const a = i / 12 * Math.PI * 2; r.position.copy(V(1.55 * Math.cos(a), MIX + 3.7 + 1.55 * Math.sin(a), ZW + 3.6)); g.add(r); } // grip ribs
    const stopBtn = outCyl(g, 0.35, ZW + 5.2, 0.15, 0, MIX + 5.0, m.mark); // 40 °C safety stop
    const hd = new THREE.Group(); hd.position.copy(V(0, MIX - 3.7, ZW + 1.6)); g.add(hd); hd.userData.press = 'pokretlo';
    outCyl(hd, 2.25, 0, 3.2, 0, 0, m.chrome);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(1.1 * CM, 5.7 * CM, 3.2 * CM), m.chrome); grip.position.copy(V(0, 0, 4.6)); hd.add(grip);
    // FixFit S outlet below, hose elbow pointing down
    outCyl(g, 3.05, ZW, 1.4, 0, FIX, m.chrome, 2.9);
    const nub = cyl(g, 0.9, 0.9, 2.4, m.chrome, 20); nub.position.copy(V(0, FIX - 1.6, ZW + 2.6));
    // shower arm: rosette, horizontal tube, 53 mm drop, ball joint and the overhead head
    outCyl(g, 4, ZW, 2, 0, ARM, m.chrome, 3.8);
    const arm = new THREE.CatmullRomCurve3([V(0, ARM, ZW + 2), V(0, ARM, ZW + 30), V(0, ARM - 0.4, ZW + 36.5), V(0, ARM - 3, ZW + 38.9), V(0, ARM - 5.3, ZW + 38.9)], false, 'catmullrom', 0.2);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 48, 1.0 * CM, 16), m.chrome));
    const hc = ZW + 38.9, hy = ARM - 5.3 - 3.2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5 * CM, 24, 16), m.chrome); ball.position.copy(V(0, ARM - 6.2, hc)); g.add(ball);
    const head = cyl(g, 12, 11.6, 1.6, m.chrome, 72); head.position.copy(V(0, hy, hc));
    const dome = cyl(g, 4, 11, 1.0, m.chrome, 72); dome.position.copy(V(0, hy + 1.3, hc));
    const face = new THREE.Mesh(new THREE.CircleGeometry(11.3 * CM, 72), m.face); face.rotation.x = Math.PI / 2; face.position.copy(V(0, hy - 0.81, hc)); g.add(face);
    // Pulsify S holder (15° tilt) with the hand shower in it
    const hb = new THREE.Mesh(new THREE.BoxGeometry(5.3 * CM, 5 * CM, 2.2 * CM), m.chrome); hb.position.copy(V(HOLD.x, HOLD.y, ZW + 1.1)); g.add(hb);
    const cradle = new THREE.Mesh(new THREE.TorusGeometry(1.7 * CM, 0.5 * CM, 10, 24, Math.PI * 1.3), m.chrome);
    cradle.rotation.set(Math.PI / 2 - 0.26, 0, -Math.PI * 0.15 - Math.PI / 2); cradle.position.copy(V(HOLD.x, HOLD.y + 1.5, ZW + 4.5)); g.add(cradle);
    const hs = new THREE.Group(); hs.position.copy(V(HOLD.x, HOLD.y + 1.5, ZW + 4.5)); hs.rotation.x = 0.26; g.add(hs); // tilted 15°
    const handle = cyl(hs, 1.55, 1.25, 18, m.chrome, 32); handle.position.y = -2 * CM;
    const neck = cyl(hs, 1.8, 1.55, 2, m.chrome, 32); neck.position.y = 8 * CM;
    const hh = new THREE.Group(); hh.position.y = 13.2 * CM; hs.add(hh);                       // head: disc facing +z
    const disc = cyl(hh, 5.25, 5.25, 2.6, m.chrome, 56); disc.rotation.x = Math.PI / 2;
    const hf = new THREE.Mesh(new THREE.CircleGeometry(4.6 * CM, 48), m.face); hf.position.z = 1.31 * CM; hh.add(hf);
    // Isiflex hose (125 cm): from the FixFit outlet down in a loop and up into the handle
    const hose = new THREE.CatmullRomCurve3([V(0, FIX - 2.8, ZW + 2.6), V(-2, FIX - 25, ZW + 6), V(-8, 50, ZW + 9), V(-17, 44, ZW + 9), V(-23, 60, ZW + 7), V(HOLD.x, 90, ZW + 4.5),
      V(HOLD.x, HOLD.y + 1.5 - 11.5, ZW + 4.5 - 11.5 * Math.sin(0.26))]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 120, 0.75 * CM, 10), m.hose));
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    face.castShadow = false; hf.castShadow = false;

    // ---- water ----
    const rain = waterJet(900), hand = waterJet(420); g.add(rain.lines, hand.lines);
    const st = { mode: 'stop', last: 0 }, ANG = { stop: 0, deszczownica: -0.9, reczna: 0.9 };
    const set = mode => { st.mode = mode; hd.rotation.z = ANG[mode]; };
    g.userData.press = { deszczownica: () => set('deszczownica'), reczna: () => set('reczna'), stop: () => set('stop'),
      pokretlo: () => set({ stop: 'deszczownica', deszczownica: 'reczna', reczna: 'stop' }[st.mode]) };
    const tmp = new THREE.Vector3(), nrm = new THREE.Vector3();
    g.userData.tick = t => {
      const dt = st.last ? Math.min(0.05, (t - st.last) / 1000) : 0; st.last = t;
      rain.flow += ((st.mode === 'deszczownica' ? 1 : 0) - rain.flow) * Math.min(1, dt * 4);
      hand.flow += ((st.mode === 'reczna' ? 1 : 0) - hand.flow) * Math.min(1, dt * 4);
      if (rain.flow < 0.01 && !rain.drops.some(d => d.live) && hand.flow < 0.01 && !hand.drops.some(d => d.live)) { rain.lines.visible = hand.lines.visible = false; return; }
      g.updateWorldMatrix(true, false);
      const floorY = -g.getWorldPosition(tmp).y; // the floor, in this group's space (holder sits at elev)
      rain.lines.visible = hand.lines.visible = true;
      stepJet(rain, dt, d => {
        const r = 10.5 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
        d.p.set(r * Math.cos(a) * CM, (hy - 0.9) * CM, (hc + r * Math.sin(a)) * CM);
        d.v.set(Math.cos(a) * r * 0.012, -1.6 - Math.random() * 0.4, Math.sin(a) * r * 0.012);
      }, floorY);
      stepJet(hand, dt, d => {
        const r = 4.2 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
        d.p.set(r * Math.cos(a) * CM, r * Math.sin(a) * CM, 1.4 * CM); hh.localToWorld(d.p); g.worldToLocal(d.p);
        nrm.set(Math.cos(a) * r * 0.03, Math.sin(a) * r * 0.03, 1).normalize();
        nrm.applyQuaternion(hh.quaternion).applyQuaternion(hs.quaternion); // head and the tilted handle, in g's space
        d.v.copy(nrm).multiplyScalar(1.8 + Math.random() * 0.4);
      }, floorY);
    };
    return g;
  },
};
