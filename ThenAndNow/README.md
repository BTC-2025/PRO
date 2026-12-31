# Somewhere Between Then & Now

Copy this folder's contents into your cloned repo, keeping the existing .git folder. Review differences before committing. Use Node 22+ and npm install, then npm run dev for localhost port 8000. Run npm run build before pushing. For Vercel, import the repository with the Other preset and use dist as output. A Git push triggers deployment only once hosting is connected.

The dist directory includes the editable HTML, configuration, music, fonts, and artwork. Keep it in Git. The build replaces only dist/app.js. You can also serve dist directly without installing anything.

Edit dist/story.js for the recipient name, college, thoughts and confession. Keep at least one page and one thought. Put approved photos in dist/photos/ and set photos to an array like [{"src":"photos/first.webp","caption":"An afternoon on campus"}]. Keep photos empty for the rose scene. Personal details and images will be accessible to site visitors. Use private hosting during review.

main.js handles Three.js models, animation and chapters. soft.js projects the same geometry to Canvas when WebGL is unavailable. The scenery is illustrated. The app sends no responses, uses no analytics and has no backend. The keepsake date comes from the visitor's device.
