# Demo 1 — Alternative Perspectives

A local Three.js prototype. Ten fixed perspective cameras capture an enclosed furnished room, an eighteen-metre hallway, and a reading alcove. Their views appear in a pannable canvas of irregular comic panels, including 3:1 strips and 1:3 vertical panels. No visible text or panel labels.

## Run

```sh
cd "Demo 1"
npm install
npm run dev -- --port 5173
```

Open http://localhost:5173. `npm run build` creates a static build in `dist/`. `npm test` runs collision/navigation regression tests.

## Controls

- Click / tap floors to walk and objects to approach and interact, **only in a panel where the character is currently visible**.
- Empty panels and panels where a wall or furniture hides the character ignore commands. They can still be dragged to pan the canvas.
- Two-finger trackpad scrolling or a pointer drag pans the canvas.
- Trackpad pinch, control-scroll, or a two-finger touch pinch zooms around the pointer.
- The corner-bracket icon fits all panels; the circular arrow restarts the room.
- Keyboard: arrows pan, `+` / `-` zoom, `0` / `Home` fit the panels. Space-drag and middle-mouse drag also pan.

## World and interactions

Walls, ceiling, door angle, chest, furniture, collisions, character, and inventory are shared across every camera. Opening or closing the door changes it everywhere. Its animated leaf is solid, and the passage stays blocked while it is closed or insufficiently open. The chest always exists and its lid state is shared.

Lighting, the lamp's illumination, and the presence of the nonblocking key can differ between perspectives. Move into the window close-up to collect the key, then use it on the chest. Click the open chest again to take the flower. Doors can be opened and closed without the key.

Cameras stay fixed inside the architecture. No walls or ceilings are hidden to provide cutaway views. Most walkable locations appear in two or three cameras; overlap increases at transitions. To navigate, follow the character from one overlapping camera to the next.

## Structure

`src/main.js` builds the geometry, cameras, articulated character, input, and render-target composition. `src/navigation.js` owns the camera-independent collision and navigation rules. Camera coverage checks body samples against both the clipped panel polygon and actual scene occlusion. Click rays stop at the first visible solid surface, so walls and furniture cannot be clicked through.

One WebGL renderer renders the world into per-camera render targets, then composites the textures onto polygonal meshes in a separate orthographic **2D canvas** scene. The world cameras all use perspective projection. Off-screen panels are skipped. All assets are generated locally; no accounts, backend, or remote assets are required. State resets on refresh.

## Verification

Five automated navigation tests cover closed and moving doors, the swung leaf, furniture corners, the corridor-to-alcove turn, and clicks outside the floor plan. Browser checks cover empty-panel rejection, visibility through occluding walls, key/chest/flower interactions, shared door closure, and a complete journey through the room and hallway to the far alcove. Panning, zooming, reset, and touch input are also checked.

Read-only `window.__demo` probes are available only in Vite development mode for inspecting coverage, projecting world points, and checking routes. They do not move the character or alter game state.
