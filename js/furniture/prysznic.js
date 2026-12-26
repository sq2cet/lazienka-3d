// Hansgrohe Crometta S / Designa concealed thermostatic shower set 88002361 (chrome) — two wall items:
// the controls line (FixFit outlet on the left, Ecostat S thermostat in the middle, hand shower holder on the right, all
// at one height — owner) and the overhead shower on its arm, whose height is set separately.
// Parts and dimensions from the retailer's set page and the part drawings / photos:
//  - Ecostat S trim 15758000: round plate Ø 150 × 16 mm; top: shut-off / flow selector handle Ø 30 ("0", "1"),
//    bottom: thermostat (temperature) handle Ø 45 with the 40 °C stop; both on a collar, with a flat grip fin;
//    axes 74 mm apart, projection 52–80 mm; iBox universal body hidden in the wall
//  - Crometta S 240 overhead shower 26724000: Ø 240, 60 mm high with the ball joint
//  - shower arm 27413000: 389 mm, rosette Ø 80 × 20, 53 mm drop to the head joint
//  - Pulsify S 105 hand shower + holder set 24307000: head Ø 105, holder 53 × 50 mm tilted 15°, hose 125 cm
//  - FixFit S wall outlet 26453000: Ø 61 × 38
// Default heights from the owner's layout (controls line ~110 cm, overhead face ~201 cm); both items move up and down.
// Working: the top handle (click it, or the panel of either item) switches overhead / hand shower / off; water is
// animated streaks. One shower per room: the mode is shared by the two items.
import * as THREE from 'three';
import { CM } from './common.js';
import { keep } from '../textures.js';

const SHOWER = { mode: 'stop' };
const setMode = m => { SHOWER.mode = m; };
const PRESSES = [{ key: 'deszczownica', label: 'Deszczownica' }, { key: 'reczna', label: 'Słuchawka' }, { key: 'stop', label: 'Zakręć' }];
const pressMap = () => ({ deszczownica: () => setMode('deszczownica'), reczna: () => setMode('reczna'), stop: () => setMode('stop'),
  pokretlo: () => setMode({ stop: 'deszczownica', deszczownica: 'reczna', reczna: 'stop' }[SHOWER.mode]) });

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

// Plate markings (Ecostat S): "0" / "1" at the selector, hansgrohe logo, "40" stop, red (hot) and blue (cold) marks
let DECAL = null;
function decalTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), k = 512 / 15, cy = 256;
  const at = (dx, dy) => [256 + dx * k, cy - dy * k];
  x.fillStyle = '#4a4d50'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 22px system-ui, sans-serif'; x.fillText('0', ...at(0.9, 6.1)); x.fillText('1', ...at(-2.5, 2.6));
  x.font = '600 17px system-ui, sans-serif'; x.fillText('hansgrohe', ...at(-1.2, 0.45));
  x.font = 'bold 24px system-ui, sans-serif'; x.fillText('40', ...at(0.6, -0.6));
  x.strokeStyle = '#c62f2f'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(...at(0, -3.7), 3.25 * k, Math.PI * 0.82, Math.PI * 1.02); x.stroke();
  x.fillStyle = '#2f7fd0'; x.beginPath(); x.arc(...at(2.9, -1.7), 6, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return keep(t);
}
// Ecostat S handle: collar on the plate, cylindrical knob, flat grip fin standing on top of its rear half
function handle(parent, r, len, zw, collar) {
  const m = mats(), h = new THREE.Group(); h.position.copy(V(0, 0, zw)); parent.add(h);
  outCyl(h, r + collar, 0, 0.9, 0, 0, m.chrome, r + collar - 0.15);
  const kn = outCyl(h, r, 0.9, len - 0.9, 0, 0, m.chrome); kn.geometry = new THREE.CylinderGeometry(r * CM, r * CM, (len - 0.9) * CM, 48);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(r * CM, 48), m.chrome); cap.position.copy(V(0, 0, len)); h.add(cap);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(r * 0.32 * CM, r * 0.85 * CM, len * 0.48 * CM), m.chrome);
  fin.position.copy(V(0, r + r * 0.3, 0.9 + len * 0.24)); h.add(fin);
  return h;
}

const D = 14, ZW = -D / 2, LINE = 60;                 // controls item: depth, wall face, height of the line
const FIX_X = -20, HOLD_X = 21;
export const shower = {
  id: 'hansgrohe-88002361', name: 'Prysznic Hansgrohe: termostat Ecostat S, słuchawka Pulsify S, przyłącze FixFit S', wall: true,
  dims: { w: 56, d: D, h: LINE + 30 },
  collide: [{ x: 0, z: 0, w: 56, d: D, y0: 0, y1: LINE + 30 }],
  presses: PRESSES, pressLabel: 'Woda (albo kliknij górne pokrętło termostatu)',
  build() {
    const m = mats(), g = new THREE.Group();
    // Ecostat S: plate with markings; selector on top (clickable), thermostat below
    const pl = outCyl(g, 7.5, ZW, 1.6, 0, LINE, m.chrome); pl.geometry = new THREE.CylinderGeometry(7.3 * CM, 7.5 * CM, 1.6 * CM, 64);
    DECAL ??= decalTexture();
    const dc = new THREE.Mesh(new THREE.CircleGeometry(7.3 * CM, 64), keep(new THREE.MeshStandardMaterial({ map: DECAL, transparent: true, roughness: 0.3, metalness: 0.2 })));
    dc.position.copy(V(0, LINE, ZW + 1.62)); g.add(dc);
    const top = new THREE.Group(); top.position.copy(V(0, LINE + 3.7, 0)); g.add(top); top.userData.press = 'pokretlo';
    handle(top, 1.5, 4.2, ZW + 1.6, 0.6);
    const tmp = new THREE.Group(); tmp.position.copy(V(0, LINE - 3.7, 0)); g.add(tmp);
    handle(tmp, 2.25, 5.6, ZW + 1.6, 0.6);
    const stopBtn = outCyl(tmp, 0.4, ZW + 6.2, 0.9, 0, -2.6, m.chrome); stopBtn.rotation.x = 0; stopBtn.position.copy(V(0, -2.55, ZW + 6.6)); // 40 °C stop
    // FixFit S outlet on the left, its hose connector pointing down
    outCyl(g, 3.05, ZW, 3.8, FIX_X, LINE, m.chrome, 2.7);
    const nub = cyl(g, 0.9, 0.9, 2.2, m.chrome, 20); nub.position.copy(V(FIX_X, LINE - 3.6, ZW + 2.2));
    // Pulsify S holder on the right (15° tilt) with the hand shower
    const hb = new THREE.Mesh(new THREE.BoxGeometry(4 * CM, 5.3 * CM, 2.2 * CM), m.chrome); hb.position.copy(V(HOLD_X, LINE, ZW + 1.1)); g.add(hb);
    const cradle = new THREE.Mesh(new THREE.TorusGeometry(1.7 * CM, 0.5 * CM, 10, 24, Math.PI * 1.3), m.chrome);
    cradle.rotation.set(Math.PI / 2 - 0.26, 0, -Math.PI * 0.15 - Math.PI / 2); cradle.position.copy(V(HOLD_X, LINE + 1.5, ZW + 4.5)); g.add(cradle);
    const hs = new THREE.Group(); hs.position.copy(V(HOLD_X, LINE + 1.5, ZW + 4.5)); hs.rotation.x = 0.26; g.add(hs);
    const hdl = cyl(hs, 1.55, 1.25, 18, m.chrome, 32); hdl.position.y = -2 * CM;
    const neck = cyl(hs, 1.8, 1.55, 2, m.chrome, 32); neck.position.y = 8 * CM;
    const hh = new THREE.Group(); hh.position.y = 13.2 * CM; hs.add(hh);
    const disc = cyl(hh, 5.25, 5.25, 2.6, m.chrome, 56); disc.rotation.x = Math.PI / 2;
    const hf = new THREE.Mesh(new THREE.CircleGeometry(4.6 * CM, 48), m.face); hf.position.z = 1.31 * CM; hh.add(hf);
    // Isiflex hose (125 cm): down from the outlet, a loop under the thermostat, up into the handle
    const hose = new THREE.CatmullRomCurve3([V(FIX_X, LINE - 4.7, ZW + 2.2), V(FIX_X + 1, LINE - 22, ZW + 5), V(-12, 12, ZW + 8), V(0, 4, ZW + 9),
      V(12, 10, ZW + 8), V(HOLD_X, 32, ZW + 5.5), V(HOLD_X, LINE + 1.5 - 11.5, ZW + 4.5 - 11.5 * Math.sin(0.26))]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 120, 0.75 * CM, 10), m.hose));
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    dc.castShadow = hf.castShadow = false;

    // hand shower water + the selector's position
    const hand = waterJet(420); g.add(hand.lines);
    const ANG = { stop: 0, deszczownica: 0.9, reczna: -0.9 }, st = { last: 0 }, tv = new THREE.Vector3(), nrm = new THREE.Vector3();
    g.userData.press = pressMap();
    g.userData.tick = t => {
      const dt = st.last ? Math.min(0.05, (t - st.last) / 1000) : 0; st.last = t;
      top.rotation.z += (ANG[SHOWER.mode] - top.rotation.z) * Math.min(1, dt * 12);
      hand.flow += ((SHOWER.mode === 'reczna' ? 1 : 0) - hand.flow) * Math.min(1, dt * 4);
      if (hand.flow < 0.01 && !hand.drops.some(d => d.live)) { hand.lines.visible = false; return; }
      hand.lines.visible = true;
      g.updateWorldMatrix(true, true);
      const floorY = -g.getWorldPosition(tv).y;
      stepJet(hand, dt, d => {
        const r = 4.2 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
        d.p.set(r * Math.cos(a) * CM, r * Math.sin(a) * CM, 1.4 * CM); hh.localToWorld(d.p); g.worldToLocal(d.p);
        nrm.set(Math.cos(a) * r * 0.03, Math.sin(a) * r * 0.03, 1).normalize().applyQuaternion(hh.quaternion).applyQuaternion(hs.quaternion);
        d.v.copy(nrm).multiplyScalar(1.8 + Math.random() * 0.4);
      }, floorY);
    };
    return g;
  },
};

// Crometta S 240 on the 389 mm arm; origin = the bottom of the shower face, so the item's height is the face height
const OD = 51, OZ = -OD / 2, HC = OZ + 38.9, ARM_Y = 3.2 + 5.3 + 0.6;
export const overhead = {
  id: 'crometta-s-240', name: 'Deszczownica Hansgrohe Crometta S 240 z ramieniem 389 mm', wall: true,
  dims: { w: 24, d: OD, h: ARM_Y + 4 },
  collide: [{ x: 0, z: 0, w: 24, d: OD, y0: 0, y1: ARM_Y + 4 }],
  presses: PRESSES, pressLabel: 'Woda (albo kliknij górne pokrętło termostatu)',
  build() {
    const m = mats(), g = new THREE.Group();
    outCyl(g, 4, OZ, 2, 0, ARM_Y, m.chrome, 3.8);                                  // rosette Ø 80 × 20
    const arm = new THREE.CatmullRomCurve3([V(0, ARM_Y, OZ + 2), V(0, ARM_Y, OZ + 30), V(0, ARM_Y - 0.4, OZ + 36.5), V(0, ARM_Y - 3, HC), V(0, ARM_Y - 5.3, HC)], false, 'catmullrom', 0.2);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 48, 1.0 * CM, 16), m.chrome));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5 * CM, 24, 16), m.chrome); ball.position.copy(V(0, 3.0, HC)); g.add(ball);
    const head = cyl(g, 12, 11.6, 1.6, m.chrome, 72); head.position.copy(V(0, 0.8, HC));
    const dome = cyl(g, 4, 11, 1.0, m.chrome, 72); dome.position.copy(V(0, 2.1, HC));
    const face = new THREE.Mesh(new THREE.CircleGeometry(11.3 * CM, 72), m.face); face.rotation.x = Math.PI / 2; face.position.copy(V(0, -0.01, HC)); g.add(face);
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    face.castShadow = false;
    const rain = waterJet(900); g.add(rain.lines);
    const st = { last: 0 }, tv = new THREE.Vector3();
    g.userData.press = pressMap();
    g.userData.tick = t => {
      const dt = st.last ? Math.min(0.05, (t - st.last) / 1000) : 0; st.last = t;
      rain.flow += ((SHOWER.mode === 'deszczownica' ? 1 : 0) - rain.flow) * Math.min(1, dt * 4);
      if (rain.flow < 0.01 && !rain.drops.some(d => d.live)) { rain.lines.visible = false; return; }
      rain.lines.visible = true;
      g.updateWorldMatrix(true, false);
      const floorY = -g.getWorldPosition(tv).y;
      stepJet(rain, dt, d => {
        const r = 10.5 * Math.sqrt(Math.random()), a = Math.random() * Math.PI * 2;
        d.p.set(r * Math.cos(a) * CM, -0.1 * CM, (HC + r * Math.sin(a)) * CM);
        d.v.set(Math.cos(a) * r * 0.012, -1.6 - Math.random() * 0.4, Math.sin(a) * r * 0.012);
      }, floorY);
    };
    return g;
  },
};
