# Kost 72 chambres en 3D

Maquette interactive d'un kost (72 chambres, terrain de 20 × 50 m) d'après https://www.tiktok.com/@media.mirza/video/7686470809145183509
Un seul fichier autonome : `docs/index.html` (three.js, polices et textures compris).

- `npm install && node build.mjs` : reconstruit `docs/index.html`
- `src/build.js` : bâtiment et chambre ; `src/kit.js` : matières et ombres ; `src/main.js` : vues et interface
- `node shots.mjs <url> <dossier> 390x844` : captures ; `node tap.mjs <url> <profil>` : essai des appuis

Langues : français et indonésien (table `TX` dans `src/main.js`), bouton FR / ID, ou `?lang=id` / `?lang=fr` ; sans paramètre, langue de l'appareil (indonésien ou malais → ID, sinon FR).
