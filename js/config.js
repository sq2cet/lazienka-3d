// Room configuration. All dimensions in centimetres.
// Plan: x to the right, y down (as on sheet A_100). Points are the inner wall faces (raw, before plaster/tiles).
// PLACEHOLDER: the bathroom walls come from the owner's measurements (not received yet).

export const ROOM = {
  name: 'Łazienka',
  note: 'Wymiary tymczasowe — czekają na pomiary ścian.',
  height: 260, // from the finished floor
  // Construction photos show the bare slab; the finished floor (screed with underfloor heating) is ~17 cm higher.
  // Heights read from photos (window sills, electrical boxes) are measured from the slab and converted below.
  screed: 17,

  // Wall i runs from points[i] to points[i+1]; the first wall (y = 0) faces north.
  points: [[0, 0], [200, 0], [200, 300], [0, 300]],
  walls: [
    { name: 'Ściana 1', thickness: 25 },
    { name: 'Ściana 2', thickness: 25 },
    { name: 'Ściana 3', thickness: 25 },
    { name: 'Ściana 4', thickness: 25 },
  ],

  // Doors and windows: { id, type: 'door' | 'window', wall, offset (from points[wall] to the opening edge), width, height, sill, ... }
  // See gabinet-3d for the full set of fields (sashWidth, sashSide, hinge).
  openings: [],

  // Electrical boxes: { wall, offset, h, kind: 'gniazdo' | 'gniazdo3' | 'lacznik' | 'termostat', fin? } or { ceiling: true, x, y, kind: 'sufit' }
  electrical: [],
};

// Convert photo-based heights to the finished-floor level
for (const o of ROOM.openings) if (o.type === 'window') {
  const top = o.sill + o.height;
  o.sill = Math.max(0, o.sill - ROOM.screed); o.height = top - ROOM.screed - o.sill;
}
for (const e of ROOM.electrical) if (!e.ceiling && !e.fin) e.h -= ROOM.screed; // fin: height already measured from the finished floor

// Furniture layout (drag with the mouse): x, y = base centre on the plan (cm),
// rot = rotation in degrees (0 = furniture front faces down the plan), elev = mounting height (cm).
export const LAYOUT = [];
