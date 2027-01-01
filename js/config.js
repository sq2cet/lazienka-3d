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
      glass: 'mleczna',   // frosted (satin) glass (owner), semi-transparent: the outside view shows through muted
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

  // Finishes (owner): Medley White Minimal 60 × 60 on the walls, Gare du Nord Grey 60 × 60 on the floor, grout 2 mm.
  // Shower zone in wood-look straight planks (Mimesis Miele 19.7 × 119.5, owner: no chevron): the floor strip from the window wall to the glass
  // line across the whole width (way in included), and the office wall from the window corner to the glass line, floor
  // to ceiling (the controls wall), planks along the strip and vertical on the wall; the rest of that wall stays Medley.
  finish: { wallTile: 'medley-white-minimal', grout: 0.2, shower: { tile: 'mimesis-miele-20x120', floor: [0, 0, 200, 91.4], wall: { wall: 1, from: 0, to: 91.4 } } },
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
  // Default arrangement set by the owner (exported from the app, 2026-12-26), including open drawers / doors (joints).
  // Office wall (x = 200): shower controls and overhead by the window, then the WC on its tiled box-in, the basin
  // cabinet with the mirror above it, the thermostat, the socket and two small towels either side of the basin.
  { id: 'wc', type: 'geberit-alba', x: 161.8, y: 128.5, rot: -90 },
  // Linear drain along the office wall, in the corner by the window
  { id: 'odplyw', type: 'odplyw-liniowy-90', x: 196, y: 45, rot: 90 },
  // Walk-in glass 140 cm from the office wall, closing the shower by the window; way in by the bedroom wall
  { id: 'szyba', type: 'walk-in-140', x: 130, y: 91.4, rot: -180 },
  { id: 'umywalka', type: 'angsjon-backsjon-80', x: 176, y: 234.7, rot: -90, elev: 34, joints: { 'szuflada-dolna': 17 } }, // lower drawer pulled out (owner's default view)
  // Mirror set flush into the tiles above the box-in and the basin (200 × 80 horizontal; size and wall changeable)
  { id: 'lustro', type: 'lustro', x: 199.9, y: 193.5, rot: -90, elev: 120 },
  { id: 'gniazdo', type: 'gniazdo', x: 198.9, y: 288.4, rot: -90, elev: 105 },
  { id: 'termostat', type: 'termostat', x: 199.1, y: 179.2, rot: -90, elev: 105 },
  { id: 'gniazdo-dol', type: 'gniazdo', x: 141.8, y: 298.9, rot: -180, elev: 89 },
  // Electric towel radiator on the door wall, between the office-wall corner and the door
  { id: 'grzejnik', type: 'horos-96x50', x: 166.2, y: 296, rot: -180, elev: 116 },
  // Two IKEA HAVBÄCK wall cabinets stacked one above the other on the bedroom wall by the door-wall corner
  { id: 'szafka-1', type: 'havback-40x15x95', x: 7.5, y: 259.4, rot: 90, elev: 21, strona: 'lewa' },
  { id: 'szafka-2', type: 'havback-40x15x95', x: 7.5, y: 259.4, rot: 90, elev: 116, strona: 'lewa', joints: { drzwi: 33 } }, // door ajar
  // Six IKEA BROGRUND hooks: on the bedroom wall two hand towels 50 × 100 (burgundy, IKEA GULVIAL turquoise) and two
  // empty hooks; on the office wall either side of the basin two small 30 × 50 towels (green, turquoise)
  // IKEA BROGRUND toilet-roll holder with a roll, on the side of the vanity facing the WC (owner)
  { id: 'papier', type: 'brogrund-papier', x: 165, y: 190.2, rot: -180, elev: 62 },
  { id: 'hak-1', type: 'brogrund-hak', x: 2, y: 117, rot: 90, elev: 186, recznik: 'bordowy' },
  { id: 'hak-2', type: 'brogrund-hak', x: 198, y: 180.8, rot: -90, elev: 94, recznik: 'zielony', rozmiar: 'maly' },
  { id: 'hak-3', type: 'brogrund-hak', x: 198, y: 289.9, rot: -90, elev: 94, recznik: 'gulvial', rozmiar: 'maly' },
  { id: 'hak-4', type: 'brogrund-hak', x: 2, y: 141.8, rot: 90, elev: 186, recznik: 'gulvial' },
  { id: 'hak-5', type: 'brogrund-hak', x: 2, y: 165.4, rot: 90, elev: 185 },
  { id: 'hak-6', type: 'brogrund-hak', x: 2, y: 191, rot: 90, elev: 185 },
  // IKEA STOREDAMM acacia bench (owner: replaces the NÄMMARÖ, which replaced the bamboo stool) along the bedroom wall,
  // between the way into the shower and the HAVBÄCK cabinets
  { id: 'lawka', type: 'storedamm-lawka', x: 16, y: 178, rot: 90 },
  // Concealed shower set on the office wall behind the glass: the controls line (outlet left, thermostat middle,
  // hand shower right) and the overhead shower, its height set separately
  { id: 'prysznic', type: 'hansgrohe-88002361', x: 193, y: 48.8, rot: -90, elev: 49 },
  { id: 'deszczownica', type: 'crometta-s-240', x: 174.5, y: 49.3, rot: -90, elev: 201 },
];
