# Balaji’s Story — 18 scenes
Extract the full folder. Open ThenAndNow-Full in Antigravity and run npm start using Node.js 18+. No npm install is needed to play the bundled version.

Open http://127.0.0.1:8000/3d-story/ or visit the root. Tap for the next dialogue, use the bottom menu to jump to any scene, or open /3d-story/?scene=8. The crossing plays as a 28-second sequence with a skip option. The last question stays until Replay.

## Routes
- /3d-story/ — new hybrid 18-scene production
- /crossing/ — isolated shot study for Scene 14
- /film/ — original 18-scene photo comic
- /cinematic-test/ — older version and shared media

## Editing
- src/story.js contains the dialogue and shot order after the opening.
- src/director.js manages the 18-scene journey, camera, props and controls. src/cast.js animates the stylized actors.
- src/scene.js and src/actors.js handle the crossing. src/original.html is the supplied draft for comparison.
- src/raster.js renders a lower-detail version without WebGL2.
- Edit dist/3d-story/index.html directly for styling. Do not delete dist. It contains the media and editable pages.
- After changing JavaScript source run npm install, npm run build and npm run build:scene. Use npm run build:phone only for changes to the older comic phone.
- For static hosting use the entire dist folder. The root redirects to the 18-scene version.

## Visual scope
The interactive story uses supplied photographic backgrounds and close-ups, stylized 3D people, camera movements and selected 3D props. The title, call and memory inserts use graphics or stills. Faces are illustrative. The temple, buildings and traffic are in the scenery, not fully modelled. The software renderer uses still props and simpler shading. The scene menu is for reviewing corrections. No response to the proposal is assumed.
Three.js license is in dist/crossing. The personal media, four model files and existing comic assets come from the supplied materials. Check permissions before sharing.
