// Room configuration. All dimensions in centimetres.
// Plan: x to the right (east), y down (south), as on sheet A_100. Points are the raw inner wall faces.
// Source: owner's measurements (sketch: 200 × 300, window 79 cm from the east wall and 52 from the west,
// door opening 92) + construction photos (heights and the door position counted from Porotherm block courses).
// Plan A_100: "4 Łazienka 2" (5.80 m²), between "8 Sypialnia 2" (west) and "9 Sypialnia 3" = the office (east).

export const ROOM = {
  name: 'Łazienka',
  note: 'Pomiar właściciela 200 × 300 cm (surowe ściany); okno, drzwi i puszki ze zdjęć z budowy.',
  height: 260, // from the finished floor (same storey as the office)
  // Construction photos show the bare slab; the finished floor (screed with underfloor heating) is ~17 cm higher.
  // Heights read from photos (window sill, electrical boxes) are measured from the slab and converted below.
  screed: 17,

  // Wall i runs from points[i] to points[i+1]; wall 0 (y = 0) faces north.
  points: [[0, 0], [200, 0], [200, 300], [0, 300]],
  walls: [
    { name: 'Ściana z oknem', thickness: 46.5 },      // external: 25 + 21.5 insulation (as in the office)
    { name: 'Ściana od gabinetu', thickness: 10 },     // 8 cm block + plaster on the office side
    { name: 'Ściana z drzwiami', thickness: 13.5 },    // corridor wall: 11.5 cm block (498 mm long in the photos) + plaster
    { name: 'Ściana od sypialni', thickness: 10 },     // 8 cm block + plaster
  ],

  // offset = distance from points[wall] to the edge of the opening, along the wall
  openings: [
    {
      // Plan: O6 70 × 140, hp=95. Owner: 52 cm from the west wall, 79 from the east → 69 wide.
      // Photos (block courses, 24.9 cm each; slab-to-ceiling = 11.1 courses = 277 cm checks out):
      // sill 4 courses above the slab (~100), frame top right under a 19 cm lintel at the ceiling (~258).
      // All of that is the raw masonry opening: plaster takes 2 cm on every side (owner) → 54 / 65 wide, sill 102, 154 tall.
      id: 'okno', type: 'window', wall: 0, offset: 52 + 2, width: 69 - 4, sill: 100 + 2, height: 158 - 4,
      sashWidth: 65,      // single tilt-and-turn sash
      sashSide: 'right',  // hinges on the right, handle on the left (seen from inside)
      glass: 'mleczna',   // frosted (satin) glass (owner); the outside view shows only through the open sash
    },
    // Door opening 92 (owner). From the photos the stretch between the door and the office wall is ~78 cm
    // (corridor side ~86 = 78 + the 8 cm partition), leaving ~30 cm to the west wall.
    // Wall 2 runs east → west, so the offset is measured from the office wall. Hinges on the west-wall side (owner:
    // reversed from the first sketch), swing into the corridor.
    // Door leaf like the office (Porta Vector B, white, black handle) with a bathroom ventilation undercut:
    // the leaf bottom ends ~2.5 cm above the floor (1 cm usual gap + 1.5 cm undercut ≈ 200 cm² of air for an 80 cm leaf).
    { id: 'drzwi', type: 'door', wall: 2, offset: 78, width: 92, height: 207, hinge: 'end', swing: 'out', undercut: 1.5 },
  ],

  // Electrical boxes read from construction photos (approximate positions; h from the bare slab).
  // kind 'puszka' = installation box whose purpose is not known yet (drawn as a bare box).
  electrical: [
    // The three wall boxes from the photos (office wall: pair at 218 / 238 cm along the wall, 175 cm above the slab;
    // door wall: one at 55 cm, 40 cm above the slab) are now the socket, thermostat and socket items in LAYOUT.
    // ceiling: four light points in a 2 × 2 grid (cable drops in a photo of the ceiling; positions estimated).
    // Owner: surface-mounted spots, white, Ø82 × 60 mm, IP54, GX53 (max 12 W), aluminium with an acrylic diffuser.
    // Switched 2 + 2 along the room (owner): circuit 1 = row by the bedroom wall, circuit 2 = row by the office wall.
    { ceiling: true, x: 60, y: 70, kind: 'spot', circuit: 1 }, { ceiling: true, x: 140, y: 70, kind: 'spot', circuit: 2 },
    { ceiling: true, x: 60, y: 170, kind: 'spot', circuit: 1 }, { ceiling: true, x: 140, y: 170, kind: 'spot', circuit: 2 },
  ],

  // Outside: the terrace lies in front of the office's garden door; its centre is 286.5 cm east of this window's centre
  // (office window centre 165 cm from its west wall + 8 cm partition + 200 − 86.5 cm here).
  outside: { deckShift: 286.5 },

  // Finishes: wall tiles laid vertically (portrait), floor tiles; grout 2 mm (owner).
  finish: { wallTile: 'naos-bianco-mat', grout: 0.2 },
};

// Convert photo-based heights to the finished-floor level
for (const o of ROOM.openings) if (o.type === 'window') {
  const top = o.sill + o.height;
  o.sill = Math.max(0, o.sill - ROOM.screed); o.height = top - ROOM.screed - o.sill;
}
for (const e of ROOM.electrical) if (!e.ceiling && !e.fin) e.h -= ROOM.screed; // fin: height already measured from the finished floor

// Furniture layout (drag with the mouse): x, y = base centre on the plan (cm),
// rot = rotation in degrees (0 = furniture front faces down the plan), elev = mounting height (cm).
export const LAYOUT = [
  // WC on a tiled frame box, back against the bedroom wall, facing the office wall
  { id: 'wc', type: 'geberit-alba', x: 38.25, y: 150, rot: 90 },
  // Linear drain along the office wall, in the corner by the window (owner: right-hand corner, along the long wall)
  { id: 'odplyw', type: 'odplyw-liniowy-90', x: 195, y: 46, rot: 90 },
  // Walk-in glass 140 cm across the room from the bedroom wall, closing the shower by the window; way in along the
  // office wall, by the drain
  { id: 'szyba', type: 'walk-in-140', x: 70, y: 101.5, rot: 0 },
  // IKEA wash-basin cabinet on the office wall between the two boxes (top of the basin at 85 cm)
  { id: 'umywalka', type: 'angsjon-backsjon-80', x: 176, y: 228, rot: -90, elev: 16 },
  // Mirror 80 × 200 set flush into the tiles, on the bedroom wall opposite the basin
  { id: 'lustro', type: 'lustro', x: 199.85, y: 200, rot: -90, elev: 95 }, // 200 × 80 horizontal above the vanity; size and wall changeable
  // Fittings in the boxes from the photos (box centre 175 − 17 cm screed = 158 cm; low box 40 − 17 = 23 cm);
  // the mirror has cut-outs for the pair above the basin
  { id: 'gniazdo', type: 'gniazdo', x: 198.9, y: 218, rot: -90, elev: 153.75 },
  { id: 'termostat', type: 'termostat', x: 199.1, y: 238, rot: -90, elev: 153.75 },
  { id: 'gniazdo-dol', type: 'gniazdo', x: 145, y: 298.9, rot: 180, elev: 18.75 },
  // Electric towel radiator on the door wall next to the low socket, between the corner and the door
  { id: 'grzejnik', type: 'horos-96x50', x: 172, y: 296, rot: 180, elev: 45 },
  // Two separate IKEA HAVBÄCK wall cabinets above the WC box-in, 10 cm apart, doors opening away from each other
  { id: 'szafka-1', type: 'havback-40x15x95', x: 7.5, y: 125, rot: 90, elev: 135, strona: 'prawa' },
  { id: 'szafka-2', type: 'havback-40x15x95', x: 7.5, y: 175, rot: 90, elev: 135, strona: 'lewa' },
  // Six IKEA BROGRUND hooks: four on the bedroom wall with towels (two as in the stool's product photo, two IKEA GULVIAL
  // turquoise hand towels side by side as in IKEA's photo), two empty on the door wall between the corner and the frame
  ...[[2, 215, 'bordowy'], [2, 241, 'zielony'], [2, 267, 'gulvial'], [2, 293, 'gulvial']].map(([x, y, recznik], i) =>
    ({ id: `hak-${i + 1}`, type: 'brogrund-hak', x, y, rot: 90, elev: 160, recznik })),
  { id: 'hak-5', type: 'brogrund-hak', x: 12, y: 298, rot: 180, elev: 160 },
  { id: 'hak-6', type: 'brogrund-hak', x: 21, y: 298, rot: 180, elev: 160 },
  // Bamboo stool inside the shower, along the window wall
  { id: 'stolek', type: 'relaxdays-stolek', x: 95, y: 18, rot: 0 },
  // Concealed shower set on the bedroom wall, in the middle of the shower behind the glass: the controls line
  // (outlet left, thermostat middle, hand shower right) at ~110 cm and the overhead shower, its height set separately
  { id: 'prysznic', type: 'hansgrohe-88002361', x: 7, y: 50, rot: 90, elev: 50 },
  { id: 'deszczownica', type: 'crometta-s-240', x: 25.5, y: 50, rot: 90, elev: 205 },
];
