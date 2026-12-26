# Kost 72 chambres en 3D

Maquette interactive d'un kost (72 chambres, terrain de 20 × 50 m) d'après https://www.tiktok.com/@media.mirza/video/7686470809145183509
Un seul fichier autonome : `docs/index.html` (three.js, polices et textures compris).

- `npm install && node build.mjs` : reconstruit `docs/index.html`
- `src/build.js` : bâtiment et chambre ; `src/kit.js` : matières et ombres ; `src/main.js` : vues et interface
- `node shots.mjs <url> <dossier> 390x844` : captures ; `node tap.mjs <url> <profil>` : essai des appuis

Langues : français et indonésien (table `TX` dans `src/main.js`), bouton FR / ID, ou `?lang=id` / `?lang=fr` ; sans paramètre, langue de l'appareil (indonésien ou malais → ID, sinon FR).

## Version « maximum de chambres » pour Pekanbaru (`src/eco.js`, `?plan=eco82` ou `?plan=eco164`)

Remplace l'ancienne version éco de 28 / 56 chambres (commit 47ea995) ; les liens `eco28` et `eco56` ouvrent la nouvelle.
Un bloc = 10 × 50 m, 3 niveaux, deux rangées de 17 travées de 2,65 m, chambres de 3,9 m de profondeur, coursive centrale de 1,1 m et deux vides de 0,55 m.
102 travées - 2 escaliers × 3 - 3 cuisines - 1 buanderie - 10 travées de motos = 82 chambres (fonction `use`). 67 places de moto.
Chambre : 2,55 × 3,66 m dans œuvre, moins la gaine d'air = environ 9 m², salle d'eau comprise.
Estimation (décembre 2026), hors terrain, mobilier et clim, même méthode que pour la vidéo (9,4 miliar, 131 jt par chambre) :
- surface comptée par bloc : étages 2 × 376 m² + rez-de-chaussée 317 m² (coursives et parking à 50 %) = 1 069 m²
- × 4,5 jt/m² + 8 % de réseaux et clôture = 5,2 miliar, soit 63 jt par chambre ; probablement sous-estimé, car il y a une salle d'eau tous les 9 m²
- loyers relevés sur Mamikos : sans clim 550 à 750 rb ; avec clim surtout 0,9 à 1,8 jt
- non trouvé : emprise au sol maximale (KDB), recul (GSB) et nombre de niveaux autorisés à l'adresse du terrain
