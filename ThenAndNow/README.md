# Then & Now
Open this folder in Antigravity. With Node.js 18 or later run `npm run dev`, then open http://127.0.0.1:8000/film/ . No package installation needed for preview.
Use /film/?scene=8 for pizza or /film/?scene=13 for the temple.

- Edit dist/film/story.js for dialogue, shots and interactions. R and S mark the speakers, T marks thoughts.
- Edit dist/film/film.css and dist/film/index.html for styling and layout.
- Keep dist/cinematic-test/ intact. The comic uses its photos, backgrounds, audio and fonts via the HTML base tag. The older version is available there too.
- Only if editing the 3D phone module, edit root phone.js and run npm install followed by npm run build:phone.
- Serve dist as the static site. In this copy the root opens /film/. Do not delete dist during a build. It contains the editable site.
