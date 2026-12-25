# Kost 72 chambres en 3D

Maquette interactive d'un kost (72 chambres, terrain de 20 × 50 m) d'après https://www.tiktok.com/@media.mirza/video/7686470809145183509
Un seul fichier autonome : `docs/index.html` (three.js, polices et textures compris).

- `npm install && node build.mjs` : reconstruit `docs/index.html`
- `src/build.js` : bâtiment et chambre ; `src/kit.js` : matières et ombres ; `src/main.js` : vues et interface
- `node shots.mjs <url> <dossier> 390x844` : captures ; `node tap.mjs <url> <profil>` : essai des appuis

Langues : français et indonésien (table `TX` dans `src/main.js`), bouton FR / ID, ou `?lang=id` / `?lang=fr` ; sans paramètre, langue de l'appareil (indonésien ou malais → ID, sinon FR).

## Version éco pour Pekanbaru (`src/eco.js`, `?plan=eco28` ou `?plan=eco56`)

Chambre 3 × 4 m salle d'eau comprise, 2 niveaux, une aile de 28 chambres sur 10 × 50 m, deux ailes = 56 sur 20 × 50 m.
Estimation (décembre 2026), hors achat du terrain, mobilier et clim :
- surface comptée par aile = chambres 336 m² + coursives, escalier, cuisine, abri motos à 50 % (≈ 88 m²) = 424 m²
- × 4,5 jt/m² (prix d'appel d'un kost à étage, mitrarenov.com ; maison simple à Pekanbaru 3,5 à 4,2 jt, binurkontraktoramanah.com) + 8 % de réseaux et clôture = 2,06 miliar, soit 74 jt par chambre
- version de la vidéo, même méthode : 1 944 m² comptés = 9,4 miliar, soit 131 jt par chambre
- loyers relevés sur Mamikos : sans clim 550 à 750 rb ; avec clim surtout 0,9 à 1,8 jt
- 9 m² par personne et 2,7 m sous plafond : PP 12/2021 (maisons individuelles, repris comme repère)
