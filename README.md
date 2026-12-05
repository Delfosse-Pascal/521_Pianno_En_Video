# Piano en vidéo — site local hors-ligne

<!-- bloc-github:debut -->
> 📦 **Dépôt GitHub de la collection « 521_Pianno_En_Video »** — fichiers texte uniquement ; les médias restent sur le site.

- 🌐 **Site en ligne** : <https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/521_Pianno_En_Video/index.html>
- 💾 **En local** : copiez le dossier complet (avec les médias) et double-cliquez sur `index.html`.

## 📁 Contenu du dossier

| Dossier | Contenu (premier niveau) |
|---|---|
| racine | HTML : 1 · images : 3 · sous-dossiers (non versionnés) : 3 |
| `_site/` | HTML : 2 · code : 6 · sous-dossiers (non versionnés) : 1 |
| `009_Pianno_En_Video/` | HTML : 11 · vidéos : 525 |
| `musique/` | HTML : 1 · audio : 9 |

## 🚫 Ce que ce dépôt GitHub contient (et ne contient pas)

- Seuls les **fichiers texte** (HTML, CSS, JS, JSON, Markdown, TXT, scripts) de la racine et des sous-dossiers directs sont versionnés, 10 Mo maximum par fichier.
- **Ne sont pas versionnés** : images, audio, vidéos, polices, curseurs, PDF et ebooks, archives, exécutables, ainsi que tous les sous-dossiers de 2e niveau et plus.
- Un clone du dépôt ne contient donc pas les médias : la consultation complète se fait en ligne ou avec une copie locale du dossier.
<!-- bloc-github:fin -->


Galerie statique (HTML/CSS/JS pur, sans framework ni serveur) de **525 vidéos de piano** et **9 musiques**.

## Structure

```
index.html                     ← accueil (présentation, pellicule, cases dossiers)
009_Pianno_En_Video/
  index.html, page-2.html … page-11.html   ← 50 vidéos par page (25 sur la dernière)
musique/index.html             ← les 9 morceaux
_site/
  site.css        ← styles communs : 23 thèmes, menus, pellicules, curseur, lightbox
  site.js         ← menus, thèmes, polices, lightbox, pellicule défilante, curseur animé
  donnees.js      ← liste des vidéos de la pellicule du bas de page (générée)
  musique.html    ← lecteur de musique (fenêtre indépendante)
  videos.html     ← lecteur vidéo enchaîné (fenêtre indépendante)
  lecteur.js      ← logique commune des deux lecteurs
  durees.json     ← durées mesurées (cache du générateur)
  miniatures/     ← 525 miniatures JPG extraites des vidéos (ffmpeg)
  generer.py      ← générateur du site
```

Les médias (`*.mp4`, `*.mp3`) ne sont jamais modifiés ni déplacés.

## Ouverture

Double-cliquez sur `index.html`. Navigateurs conseillés : Chrome, Edge ou Firefox récents.

Pour le **lecteur de musique**, autorisez les fenêtres pop-up pour les fichiers locaux. Sinon, un message « Autorisez les fenêtres pop-up » s'affiche.

## Fonctionnalités

- **Menu réseaux sociaux** (Pinterest, Flickr, Tumblr, X, YouTube) et **barre d'outils** centrés sur toutes les pages.
- **♫ Musique** ouvre le lecteur dans sa propre fenêtre (`lecteurPascal`). Un second clic réutilise la même fenêtre, sans doublon. La musique continue pendant que vous changez de page. Le lecteur offre lecture/pause, précédent/suivant, volume, progression, aléatoire et répétition, et enchaîne les pistes. Il ne démarre jamais tout seul.
- **▶ Vidéos à la suite** : un bouton multicolore animé (arc-en-ciel qui défile et halo qui pulse) ouvre un lecteur vidéo dans sa propre fenêtre (`lecteurVideos`). Il enchaîne les 525 vidéos sans avoir à cliquer sur « suivant ». Il propose aussi précédent/suivant, aléatoire, répétition, volume, progression et la liste complète, où l'on peut cliquer pour démarrer n'importe où. Il ne démarre pas tout seul à l'ouverture, et un second clic réutilise la même fenêtre.
- **Ordre : les plus longs d'abord**, partout (pages de la galerie, mosaïque de l'accueil, pellicules, lecteurs vidéo et musique). C'est la durée réelle qui compte, pas le numéro du fichier. La durée est affichée dans la liste des lecteurs. En mode 🔀 aléatoire, le tirage est pondéré par la durée : les morceaux longs passent plus souvent, sans que le même passe deux fois de suite.
  Les durées sont mesurées une fois avec ffprobe, puis gardées dans `_site/durees.json`. Seuls les fichiers nouveaux ou modifiés sont re-mesurés.
- **Aa** fait défiler 9 polices (Segoe Script, Georgia, Segoe UI, Cambria, Palatino Linotype, Trebuchet MS, Garamond, Verdana, Consolas). Le choix est mémorisé.
- **◐ Thèmes** ouvre un panneau de 23 ambiances : chaque bouton montre ses vraies couleurs et 3 pastilles. On le ferme par Échap, par un clic à côté ou en choisissant un thème. Le choix est mémorisé et suivi par le lecteur. À la première visite, le site suit le mode clair ou sombre de Windows.
- **Curseur animé** : un anneau laser rouge en pointillés tourne, avec un point central et une traînée d'étincelles rouge/orange. Il grossit et devient doré au survol d'un lien ou d'un bouton. Il est désactivé sur écran tactile, et la traînée est désactivée si Windows demande de réduire les animations.
- **Pellicule** en haut de l'accueil : défilement à la molette ou aux flèches, cartes inclinées qui se redressent au survol.
- **Pellicule défilante automatique** en bas de chaque page : 44 miniatures avec leur nom. Elle se met en pause au survol, et un clic ouvre la vidéo à sa place dans la galerie.
- **Pages vidéo** : chaque page a sa propre mise en page (grille, masonry, pellicule, mosaïque, colonnes décalées, tuiles). La pagination est affichée en haut et en bas. Sous chaque vidéo : nom, taille, dimensions et durée (lues par le navigateur).
- **Visionneuse** : le bouton « ⤢ Agrandir » ouvre la vidéo en plein écran. Navigation par ← / → (boutons ou clavier), compteur « 3 / 50 », fermeture par ×, Échap ou clic à côté.

## Ressources externes et hors-ligne

Chaque page charge les fichiers de `filedn.eu` (favicon, `style.css`, `basedusite.css`, `script.js`, `menu.js`). Ces scripts ne bloquent jamais l'affichage.

Le site est **identique et complet sans Internet** : il a été testé avec et sans ces ressources.

`menu.js` distant insère son menu de navigation dans la barre d'outils. `site.js` le replace entre le menu social et la barre de boutons, centré et aux couleurs du thème.

## Régénérer après ajout de médias

Ajoutez vos fichiers dans un dossier (nouveau ou existant), puis lancez :

```powershell
python _site\generer.py
```

Le script recrée toutes les pages, la playlist et la pellicule du bas, extrait les miniatures manquantes et mesure les durées des nouveaux fichiers. Il demande **ffmpeg** et **ffprobe** dans le PATH.

Types reconnus : images (jpg, png, gif, webp, avif, svg, bmp), audio (mp3, ogg, wav, flac, m4a), vidéo (mp4, webm, mov).

Pour donner un joli titre à un nouveau dossier, ajoutez-le dans `TITRES` en haut de `generer.py`.
