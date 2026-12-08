# Classroom IF-105 — Computer Graphics Final Project 2026

Group 1: Nayla, Nuha, Della, Embun

This program renders classroom IF-105 of the Informatics Department as an explorable 3D scene in the browser. It is built with three.js and Vite. The shape and dimensions of the room are based on our own photos and on-site measurements.

Presentation and demo video: [add video link]

## Running the project

Requirement: Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Then open the address shown in the terminal (usually http://localhost:5173).

To build a deployable version (`dist/` folder):

```bash
npm run build
npm run preview
```

Note: opening `index.html` directly (double-click) does not work, because browsers block loading textures from local files. Always run it with `npm run dev`.

## Controls

| Input | Action |
|---|---|
| Mouse drag | Rotate the camera (orbit mode) |
| Scroll | Zoom |
| F | Switch between walk mode (first-person) and orbit mode |
| W A S D | Walk (walk mode) |
| Shift | Walk faster |
| Mouse movement | Look around (walk mode) |
| Esc | Leave walk mode |
| Click the TV | Turn the TV on and show the next slide; after the last slide the TV turns off |
| Click a door | Open / close the door |
| Click a chair | Slide the chair |
| Lights button | Turn the ceiling lights on / off |
| Day / Night button | Switch between day and night |
| ? button | Show the controls (hover, or tap on touch screens) |

## What we built

**Modeling.** A tiered room with 5 rows of desks (1 row on the lower floor and 4 tiers), arranged 5–10–5, with the side groups angled 18° toward the center as in the real classroom. The tier floors are built with `ExtrudeGeometry` from 2D shapes, including the recessed steps in the aisles. The curved lecturer desk also uses `ExtrudeGeometry`. Other objects are assembled from several parts inside a `Group` (for example the TV with its stand, shelf, slanted legs and wheels).

**Transformation and camera.** Each object is created once, duplicated with `clone()`, and positioned and rotated in `susunKelas.js`. The camera has two modes: orbit (`OrbitControls`, with zoom and angle limits) and walk mode (`PointerLockControls`), which cannot pass through walls or desks and follows the height of the tiers.

**Lighting.** AmbientLight and HemisphereLight for base lighting, a DirectionalLight as sunlight from the windows with shadows, and SpotLights for the ceiling lamps. All materials use `MeshStandardMaterial` (PBR).

**Textures and materials.** The floor, wood panels, desks and the view outside the windows use photos we took in the classroom. The chair upholstery uses a bump map, and the metal chair frames use a roughness map and an environment map so they look like reflective chrome.

**Additional features.**
- Day / night mode and a ceiling light switch.
- The TV shows presentation slides (each image is applied as an `emissiveMap`, so the screen stays bright when the lights are off).
- Walk mode with collision and climbing the tiers.
- Chairs can be slid with an animation, doors can be opened.
- Objects light up slightly when hovered with the mouse (`Raycaster`).

## Folder structure

```
src/
  main.js              scene, renderer, render loop, connects the UI
  shared/              ukuran.js (all dimensions in meters), materials, helpers,
                       layoutAuditorium.js (tier and desk positions)
  tataLetak/           susunKelas.js — places every object in the room
  ruangan/             floor, walls, ceiling, doors, windows, ceiling lamps
  meja/                student desks, brown desk, lecturer desk, window sunlight
  kursi/               chairs, base lighting, camera
  elektronik/          TV, whiteboard, monitor, AC, UI panel
  interaksi/           klik.js — click and hover detection
public/
  textures/            textures
  slides/              slides shown on the TV (slide1.jpg, slide2.jpg, ...)
```

All dimensions are stored in `src/shared/ukuran.js`. Changing a value there updates the whole model.

## Team contributions

Each member was responsible for one area of the project. The work also overlapped: members often helped with and refined each other's parts, especially when combining everything into one scene.

| Member | Area of responsibility |
|---|---|
| Nayla | The room and its layout: tiered floor, walls, ceiling, doors, windows, ceiling lamps, placing all objects in the classroom |
| Nuha | Furniture: student desks, brown desk, curved lecturer desk, desk textures, sunlight from the windows, click and hover system |
| Della | Seating and navigation: all chairs and their textures, base lighting, day / night mode, orbit camera and walk mode with collision |
| Embun | Front of the room and interface: TV with slides, whiteboard, monitor, AC, UI panel, applying the measured dimensions |

All members: photographing and measuring the classroom, testing the combined program, and preparing the presentation and video.

## Asset credits

| File | Source |
|---|---|
| `textures/ruangan/lantai-foto.jpg`, `panel-kayu-foto.jpg`, `meja-foto.jpg`, `pohon-foto.jpg` | Our own photos of room IF-105 |
| `textures/meja/kayu.jpg`, `kayu-gelap.jpg`, `putih.jpg` | [fill in: made by us / source + link] |
| `textures/kursi/*` | [fill in: our own photo / made by us / source + link] |
| `slides/slide1.jpg` – `slide5.jpg` | Slides 1–5 of the Computer Graphics Final Project announcement from the lecturer (CG_FP_Announcement) |

Libraries: [three.js](https://threejs.org) (MIT License), [Vite](https://vitejs.dev) (MIT License).