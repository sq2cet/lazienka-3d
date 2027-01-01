# Łazienka 3D

An interactive 3D model of a bathroom (200 × 300 cm, 260 cm high) that runs in the browser, built with Three.js. It reuses the engine of
[gabinet-3d](https://github.com/sq2cet/gabinet-3d): orbit and zoom the view, drag fixtures around, open doors and
drawers by dragging them, switch wall tiles or paint, flooring, the shower-zone tiles and lighting (sun position by date and time of day,
ceiling spots on a 2 + 2 switch) in the side panel.

The user interface is in Polish.

**Live:** https://sq2cet.github.io/lazienka-3d/

**Status:** room shell, window, door, wall and floor tiles, ceiling spots (2 + 2 switch, dimmer) are in; fixtures (all
movable): wall-hung WC on a tiled frame box with hinged seat and lid and working flush buttons (swirling flush), 90 cm
linear drain, 140 cm walk-in glass panel, IKEA wash-basin cabinet with sliding drawers and a Hansgrohe Talis E mixer (click the lever: running water),
concealed Hansgrohe shower set with working overhead and hand shower (animated water), electric towel radiator, mirror
set flush into the tiles (live reflection; size and wall adjustable), sockets and a floor-heating thermostat in the
installation boxes, two IKEA wall cabinets with opening doors, an IKEA STOREDAMM acacia bench (63 × 31 × 41), six hooks with towels, a toilet-roll holder with a roll on the side of the vanity. Window opening reduced by 2 cm of plaster on every side; tiled reveal and flush sill
inside, plastered reveal and an anthracite sheet sill outside.

## Running locally

The site is plain static files: nothing to install, no build step. ES modules need an HTTP server
(opening `index.html` via `file://` will not work):

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js 0.160 is loaded from the jsDelivr CDN through the `importmap` in `index.html`, so an internet connection is required.

Settings and the layout are saved in the browser's `localStorage` (key `lazienka3d-v1`, separate from gabinet-3d),
so every visitor has their own layout. "Kopiuj układ (JSON)" copies the current layout to the clipboard.

## Controls

| Action | How |
|---|---|
| Orbit the view | drag the background |
| Zoom | mouse wheel |
| Pan | right mouse button |
| Move a piece | drag it |
| Rotate a piece | right button / Ctrl + drag, the orange ring, keys R (90°), Q/E (15°) |
| Doors, drawers, WC seat and lid | drag the part |

## Conventions (carried over from gabinet-3d)

Geometry and data
- Config in centimetres, scene in metres (`CM = 0.01`). Plan x → scene x, plan y → scene z; the first wall faces north.
- `ROOM.points` are the raw inner wall faces from the plan; wall thickness per wall.
- Heights read from construction photos are measured from the bare slab and converted to the finished floor
  (`ROOM.screed`, ~17 cm of screed with underfloor heating). Items marked `fin` are already measured from the finished floor.
- Dimensions from manufacturers win; anything estimated from photos is noted in the module header and in the
  "Źródła i założenia" panel.

Behaviour
- Nothing passes through walls, the window or other pieces. A piece that already overlaps (old layout, re-shown item)
  may move out but never further in.
- Every moving part (door leaf, window sash, cabinet doors, drawers, WC seat and lid) opens by dragging and stops at
  the first obstacle; the room door has a computed stop angle that accounts for walls and furniture.
- Wall-hung items have an adjustable height; ceiling items an adjustable drop.
- All stored state is validated on load (`fix()` in app.js): unknown values fall back to defaults.

Look
- Wall paint palette uses light shades only.
- Wood is matte, never glossy, and must show grain (vanity: oak texture from IKEA's product photo; bench: acacia).
- Floors are realistic textures built from manufacturer sample photos, straight lay (never herringbone).
- Lighting: the sun is computed astronomically for central Poland (date chips + hour slider, CET/CEST). The ceiling is
  assumed present even when hidden, and walls hidden by the cutaway still cast shadows. Shadows are soft (VSM, radius 4).
  Lamp light should bounce off the ceiling (diffuse fill), not only shine directly. The sun lights only the room
  interior: wall sections and the facade ignore it, so the low sun does not tint them orange.

Code
- Comments, README and commit messages in English; UI text in Polish.
- One module per piece of furniture in `js/furniture/`, registered in `index.js` (contract documented in `common.js`).
- Rebuilt models release GPU memory (`disposeTree`); shared materials and textures are marked with `keep()`.
- Door, window, terrace and outside-view panel sections appear only when `ROOM.openings` contains a door or window;
  the electrical toggle only when `ROOM.electrical` is not empty.
- Public code gives only a generalised location ("central Poland", 52.0° N 18.5° E).
- Construction photos stay in `ref/`, which is never committed.

## Structure

```
index.html              page, styles, importmap
js/config.js            room geometry (plan, openings, electrical fixtures) and the default layout, in cm
js/room.js              walls, floor, ceiling, door, window, skirting, sockets; cutaway (hiding walls facing the camera)
js/outside.js           the world outside the window (terrace, lawn, meadow, forest, sky) and the corridor behind the door
js/textures.js          wall and floor tile textures; GPU resource disposal helpers
js/app.js               scene, state, settings panel, collisions, dragging, lighting and the sun
js/furniture/common.js  geometry helpers (box, joint, shadows); the furniture module contract
js/furniture/*.js       one module per piece, registered in index.js
assets/plytki/          wall and floor tile textures (colour, relief, thumbnail)
assets/taras/           terrace decking tiles
assets/podlogi/         corridor vinyl planks (from gabinet-3d)
assets/meble/           furniture textures (vanity oak)
```

## Adding a piece

1. Create `js/furniture/<name>.js` exporting `{ id, name, dims: { w, d, h }, build(params) }`.
   `build` returns a `THREE.Group` whose origin is the centre of the base on the floor, front facing +z, in metres.
   The optional fields (`collide`, `variants`, `actions`, `presses`, `size`, `wall`, `ceiling`, `surface`) are documented at the top of
   `js/furniture/common.js`.
2. Add it to `CATALOG` in `js/furniture/index.js`.
3. Add an entry to `LAYOUT` in `js/config.js` (position in cm, rotation in degrees).

## Data sources

- Room: the owner's measurements (200 × 300 cm, window and door positions); heights of the window and the electrical
  boxes counted from Porotherm block courses in construction photos.
- Wall tiles: Ergon Medley White Minimal 60 × 60 (rectified, terrazzo look); floor tiles: Dado Ceramica Gare du Nord
  Grey 60 × 60 mat (concrete look, R10); 2 mm grout. Shower zone: Emil Ceramica Mimesis Miele 19.7 × 119.5
  (sold as ~20 × 120; size and photo from the shop; wood-look, rectified, straight planks with a 1/3 stagger, 2 mm grout) on the floor strip from the window wall to the
  glass line (full width, way in included, planks along the strip) and on the controls wall from the window corner to the
  glass line, floor to ceiling (planks vertical); the planks run from the floor up the wall without a break. The Mimesis
  Chevron 11 × 54 (angle ~30° read from the tile photo) was rejected by the owner and stays selectable, as do the earlier
  Halcon Carrara Naos and Paradyż U101 Grys.
  Textures prepared from the manufacturers' and shop product photos; product names belong to their respective owners.
- Ceiling spots: surface-mounted Ø82 × 60 mm, IP54, GX53 (shop listing).
- WC: Geberit AquaClean Alba bowl 146.350.01.1, 37.5 × 56.5 cm (Geberit product sheet), on a Duofix Sigma 112 cm frame;
  the box-in is 70 cm wide (owner); its 120 × 20 cm and the rim height (~40 cm) are assumptions. Flush plate Geberit Sigma30 white,
  24.6 × 16.4 × 1.2 cm (product data sheet).
- Linear drain: 90 cm stainless steel grate; the 8 cm width is an assumption.
- Wash-basin cabinet: IKEA ÄNGSJÖN / BACKSJÖN 80 × 48 × 69 cm, high-gloss white (oak effect s39629679 as a variant): sizes from the IKEA product page,
  construction from the assembly instructions AA-2381347 (cabinet) and AA-2356738 (basin); oak texture prepared from
  IKEA's product photo. Top of the basin at 103 cm (cabinet hung 34 cm above the floor) is the owner's layout.
- Basin mixer: Hansgrohe Talis E 110 (71710000): height 191 mm, outlet 104 mm, reach 112 mm (retailer data); body and
  lever shapes approximated from product photos.
- Shower: Hansgrohe Crometta S / Designa set 88002361 (Ecostat S trim 15758000, Crometta S 240 overhead 26724000,
  arm 27413000, Pulsify S 105 hand shower set 24307000, FixFit S 26453000): sizes from the part drawings and photos on
  the retailer's page. Two items: the controls line (outlet left, thermostat middle with the selector on top and the
  temperature handle below, hand shower right) and the overhead shower with its own height; heights (~110 and ~201 cm) from the owner's layout.
- Towel radiator: Excellent Horos 96 × 50, matt black, electric 400 W (GREX.HO96.SET.BL): sizes from the technical
  drawing on the retailer's page; bar grouping from the product photo.
- Wall cabinets: 2 separate IKEA HAVBÄCK 40 × 15 × 95 cm, white (405.349.96): sizes from the IKEA product page, construction
  from the assembly instructions AA-2381780 (four glass shelves, 16 mm overlay door, hinges on either side).
- Bench: IKEA STOREDAMM, solid acacia with clear lacquer (205.761.62), 63 × 31 × 41: IKEA product page and measurement
  drawing; slat, leg and stretcher sections estimated from the photos. Earlier choices stay in the catalogue: the IKEA
  NÄMMARÖ bench (605.103.10, 120 × 40 × 45, as in the living room) and the Relaxdays bamboo stool (45 × 51.5 × 34).
- Toilet-roll holder: IKEA BROGRUND stainless steel, 14 × 9 × 6 cm (00328540): sizes from the IKEA product page, shape
  from the product photos; with a Ø 12 cm roll whose loose end hangs down the front (the roll is a variant). On the side of the vanity facing the WC (owner).
- Hooks: 6 × IKEA BROGRUND stainless steel, 3 × 4 × 7 cm (20524677); towels hang on four of them as hook variants
  (colour and size), hung by the corner loop with the drape modelled on IKEA's GULVIAL photo: 50 × 100 cm hand towels
  (~76 cm long) and small 30 × 50 cm towels (~40 cm); two hooks stay empty.
- Default layout: the owner's own arrangement, exported from the app.
- Window: frosted (satin) glass (owner), semi-transparent: the outside view shows through muted, clearly through the
  open sash.
- Mirror: real reflection (three.js Reflector) of the whole room, also of the walls cut away for the camera; the
  reflection target has a stencil buffer so the outside view and the corridor stay inside the window / door openings.
- Door: hinges on the west-wall jamb, opening into the corridor (owner). Corridor behind it: vinyl planks as in the
  office's default view (Quick-Step Liv Country Charm Medium Brown, texture from gabinet-3d), drawn unlit like the
  corridor walls so the hall light does not bleach them.
- Sockets and thermostat: generic fittings placed in the installation boxes from the construction photos.
- Walk-in panel 140 × 200 cm, 8 mm glass, and the mirror (default 200 × 80 cm, horizontal): owner's sizes; heights and
  fixing are assumptions.
