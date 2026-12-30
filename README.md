# Personal portfolio

A 3D desk you can walk around, with a working desktop inside the monitor. React, TypeScript, Three.js and React Three Fiber.

- **Scroll** moves one camera from object to object. Each object is a section of the page.
- **Sit at my desk** opens a small desktop: Finder, browser, terminal, search (Ctrl/Cmd+K), and a playable port of [SiliconVSim](https://github.com/Bjablaso/Bjablason_SiliconVSim).
- **The words never wait for the 3D.** The build prerenders the page to HTML, a still image holds the desk's place, and the scene loads when the browser is idle. Without WebGL the still image simply stays.

## Run it

```bash
npm install
npm run dev
```

`npm run build` type-checks, bundles and prerenders into `dist/`.

## Where things are

| File | What it does |
| --- | --- |
| `src/content.ts` | All the text and links. Add your email and résumé here |
| `src/scene/stops.ts` | Camera position, framing and room colour for each section |
| `src/scene/Scene.tsx` | The desk, lights and camera rig |
| `src/scene/paint.ts` | The whiteboard drawing and the sleeping monitor |
| `src/os/useWindows.ts` | Window manager reducer. The array is the stack; last is in front |
| `src/os/apps.tsx` | The app list. Add an entry here (and its id in `useWindows.ts`) and it shows up in the dock, Finder and search |
| `src/os/Finder.tsx`, `Story.tsx`, `VSim.tsx` | The bigger apps. My story’s stops are in `content.ts` |
| `src/os/battle.ts` | A browser rewrite of SiliconVSim's battle, from the Java rules |

## Making the model small

The Blender export was 149.3 MB with 2.7 million triangles, 1.49 million of them in the speaker. `scripts/optimize-model.mjs` gives each object a triangle budget, rebuilds normals on hard-edged parts, converts textures to 512px WebP and compresses the result to 1.3 MB. After changing the model:

```bash
npm install --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
node scripts/optimize-model.mjs workstation.glb public/models/desk.glb
```

If the first view changes, re-render the still image with `scripts/poster.mjs`.
