# Kost 72 chambres en 3D

Maquette interactive d'un kost (72 chambres, terrain de 20 × 50 m) d'après https://www.tiktok.com/@media.mirza/video/7686470809145183509
Un seul fichier autonome : `docs/index.html` (three.js, polices et textures compris).

- `npm install && node build.mjs` : reconstruit `docs/index.html`
- `src/build.js` : bâtiment et chambre ; `src/kit.js` : matières et ombres ; `src/main.js` : vues et interface
- `node shots.mjs <url> <dossier> 390x844` : captures ; `node tap.mjs <url> <profil>` : essai des appuis

Langues : français et indonésien (table `TX` dans `src/main.js`), bouton FR / ID, ou `?lang=id` / `?lang=fr` ; sans paramètre, langue de l'appareil (indonésien ou malais → ID, sinon FR).

## Version « maximum de chambres » pour Pekanbaru (`src/eco.js`, `?plan=eco82` ou `?plan=eco164`)

Remplace l'ancienne version éco de 28 / 56 chambres (commit 47ea995) ; les liens `eco28` et `eco56` ouvrent la nouvelle.
Un bloc = 10 × 50 m, 3 niveaux, deux rangées de 17 travées de 2,65 m, chambres de 3,9 m de profondeur, couloir central plein de 2,2 m avec grilles métalliques entre les portes (pas de rambarde intérieure ; coût équivalent aux vides avec rambardes).
102 travées - 2 escaliers × 3 - 3 cuisines - 1 buanderie - 10 travées de motos = 82 chambres (fonction `use`). 67 places de moto.
Chambre : 2,55 × 3,66 m dans œuvre, moins la gaine d'air = environ 9 m², salle d'eau comprise.
Moteurs de clim en toiture, tuyaux dans les gaines : 82 moteurs dans un couloir fermé le rendraient invivable.

Estimation (décembre 2026) par bloc de 10 × 50 m :
- 1 068 m² comptés (couloirs et parking à 50 %) × 4,75 jt/m² (3 niveaux, finition économique 4,5 à 5,0 : ragakakaryapersada.com) + 8 % de réseaux et clôture, + couloir élargi = 5,65 miliar, soit 69 jt par chambre
- mobilier 3 jt (hypothèse) et clim 5 jt par chambre, pose et tuyaux compris (unité posée 3,25 à 4,7 jt) ; terrain 3 jt/m² (Tampan 2,5 à 5 jt, tenayan.com)
- loyers prudents : 1 jt avec clim, 600 rb sans ; 85 % loué ; 25 % de charges (15 à 30 % relevés) ; électricité payée par le locataire
- rendement net avec clim : 8,0 % terrain compris, 9,9 % hors terrain ; sans clim 5,1 % et 6,4 % ; à 70 % loué, 6,6 % et 8,2 %
- 2 niveaux, 51 chambres, clim : 7,3 % terrain compris, 10,1 % hors terrain
- impôt non compté : 0,5 % du chiffre d'affaires au-delà de 500 jt pour un particulier (opini.kemenkeu.go.id)
- emprise au sol : l'arrêté municipal 2/2014 définit le KDB mais ne donne pas de pourcentage ; à demander pour la parcelle

Relevé d'annonces du 26/12/2026 (prix demandés) : terrains de 400 à 900 m² à Tampan / Panam / Binawidya, 16 annonces, médiane 1.16 jt/m² ; loyers avec clim et salle d'eau, chambres de 12 m² ou moins, Tampan et Bukit Raya, 13 fiches Mamikos, médiane 1.10 jt.
Avec ces médianes : rendement net 10,0 % terrain compris (8,2 % à 70 % loué), affiché dans la maquette ; frais d'achat du terrain non comptés.

## Terrain 17 × 47 m près de l'UNRI (`?plan=eco136`)

Même code que la version max, gabarit `b` dans `CFG` (`src/eco.js`) : deux moitiés jumelles de 8,5 m, travées de 3 m × 3,3 m, couloirs de 1,9 m, 68 chambres par moitié, 98 places de moto. Constructible en deux tranches.
Travaux 9,5 miliar (2 × 922 m² comptés × 4,75 jt × 1,08), terrain 900 jt affiché ; loyer 1,1 jt, 85 % loué, 25 % de charges : 10,0 % net ; première moitié seule 9,3 % ; à 70 % loué 8,2 %.
Le plan « 164 » n'a plus de bouton ; le lien `?plan=eco164` marche encore.

### Commerces du terrain UNRI

Laverie en libre-service dans la buanderie de la moitié A (aucune chambre perdue), séchoir à linge en B, 2 locaux et 1 point d'eau potable côté rue (`shopAt`). Parking ramené de 98 à 74 motos.
Gains nets estimés : laverie 5,3 jt/mois (dont une bonne moitié du quartier, 2,5 sans), locaux 0,9 jt chacun, eau 1,5 jt ; mise 277 jt. Rendement 10,6 % (10,4 % si seuls les locataires utilisent la laverie, 8,7 % à 70 % loué) ; moitié A seule 10,3 %.

## Petit départ (`?plan=eco21`)

Gabarit `c` : terrain 14 × 33 m (annonce Binawidya, 275 jt), 2 niveaux, 21 studios de 3 × 4,5 m avec salle d'eau et coin cuisine, laverie côté rue, 18 motos, pas de cuisine commune. L'arrière reste libre pour 3 travées de plus (12 studios).
Travaux 1,73 miliar (360 m² comptés × 4,45 jt × 1,08), équipement 12 jt par studio, total 2,26 miliar hors machines de laverie. Loyer 1,2 jt (3 fiches avec cuisine privée : 0,85 à 1,25 jt), 85 % loué, 25 % de charges : 8,5 % net, 7,0 % à 70 % loué, 9,3 % avec travaux à 4 jt/m². Même nombre en chambres de 3 × 3,3 m sans cuisine à 1,1 jt : 1,75 miliar, 10,1 %.
Laverie à 2 colonnes (106 jt) : 0,3 jt/mois avec les seuls locataires, environ 2 jt avec 150 lessives du quartier.
