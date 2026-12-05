# -*- coding: utf-8 -*-
"""Génère le site statique. Usage : python _site/generer.py  (depuis n'importe où)."""
import html, json, os, subprocess
from urllib.parse import quote

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = {"image": {"jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "bmp"}, "audio": {"mp3", "ogg", "wav", "flac", "m4a"},
       "video": {"mp4", "webm", "mov"}}
IGNORE = {"_site", "node_modules"}
PAR_PAGE = 50
MISES = ["", "mise-masonry", "mise-film", "mise-mosaique", "mise-decalee", "mise-tuilee"]
TITRES = {"009_Pianno_En_Video": "Piano en vidéo", "musique": "Musique"}
e = html.escape


def type_de(nom):
    x = nom.rsplit(".", 1)[-1].lower()
    return next((t for t, s in EXT.items() if x in s), None)


def taille(o):
    if o >= 1073741824: return f"{o / 1073741824:.2f} Go".replace(".", ",")
    return f"{o / 1048576:.1f} Mo".replace(".", ",") if o >= 1048576 else f"{max(1, round(o / 1024))} Ko"


def miniature(nom):
    """Miniature vidéo (créée par ffmpeg) : _site/miniatures/<nom sans espaces ni parenthèses>.jpg"""
    m = os.path.splitext(nom)[0].replace(" ", "_").replace("(", "").replace(")", "") + ".jpg"
    chemin = os.path.join(RACINE, "_site", "miniatures", m)
    if not os.path.exists(chemin):
        src = None
        for d in os.listdir(RACINE):
            if os.path.exists(os.path.join(RACINE, d, nom)): src = os.path.join(RACINE, d, nom)
        if src:
            subprocess.run(["ffmpeg", "-v", "error", "-ss", "3", "-i", src, "-frames:v", "1", "-vf",
                            "scale=270:480:force_original_aspect_ratio=increase,crop=270:480", "-q:v", "5", "-y", chemin])
    return "_site/miniatures/" + m


CACHE_DUREES = os.path.join(RACINE, "_site", "durees.json")
try:
    with open(CACHE_DUREES, encoding="utf-8") as _f: DUREES = json.load(_f)
except (OSError, ValueError):
    DUREES = {}


def duree(d, f):
    """Durée en secondes (ffprobe), mise en cache dans _site/durees.json ; re-mesurée si la taille change."""
    p = os.path.join(RACINE, d, f); cle = f"{d}/{f}"; o = os.path.getsize(p)
    if cle not in DUREES or DUREES[cle][0] != o:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True)
        try: s = float(r.stdout.strip())
        except ValueError: s = 0.0
        DUREES[cle] = [o, s]
    return DUREES[cle][1]


def mmss(s):
    s = round(s); return f"{s // 60}:{s % 60:02d}"


def tete(titre, racine, desc):
    return f"""<!DOCTYPE html>
<html lang="fr" data-racine="{racine}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<script>(function(){{var h=document.documentElement,d=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"sombre":"clair",t=null,p=null;try{{t=localStorage.getItem("theme");p=localStorage.getItem("police");}}catch(x){{}}h.setAttribute("data-theme",t||d);var P={{"Georgia":"Georgia,serif","Segoe UI":"\\"Segoe UI\\",Arial,sans-serif","Cambria":"Cambria,Georgia,serif","Palatino":"\\"Palatino Linotype\\",Palatino,serif","Trebuchet":"\\"Trebuchet MS\\",sans-serif","Garamond":"Garamond,Georgia,serif","Verdana":"Verdana,sans-serif","Consolas":"Consolas,monospace"}};if(P[p])h.style.setProperty("--police",P[p]);}})();</script>
<link rel="canonical" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/">
<link rel="icon" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/favicondepascal.png" type="image/png">
<link rel="icon" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/favicondepascal.ico" type="image/x-icon">
<link rel="stylesheet" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/style.css">
<link rel="stylesheet" href="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/basedusite.css">
<script src="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/script.js" defer></script>
<script src="https://filedn.eu/llN3kr5vmyEBPIWCwFj3O6h/Site_Web/menu.js" defer></script>
<!-- Nos fichiers APRÈS les externes : ils ont le dernier mot -->
<link rel="stylesheet" href="{racine}_site/site.css">
<script src="{racine}_site/donnees.js" defer></script>
<script src="{racine}_site/site.js" defer></script>
</head>
"""


def menus(racine):
    return f"""<body>
<nav class="social-menu" aria-label="Réseaux sociaux">
  <ul>
    <li><a href="https://fr.pinterest.com/pascal509/mes-tableaux-tous-genre/" target="_blank" rel="noopener">Pinterest</a></li>
    <li><a href="https://www.flickr.com/photos/delfossepascal" target="_blank" rel="noopener">Flickr</a></li>
    <li><a href="https://www.tumblr.com/lestoilesdepascal" target="_blank" rel="noopener">Tumblr</a></li>
    <li><a href="https://x.com/PascalDelfossee" target="_blank" rel="noopener">X</a></li>
    <li><a href="https://www.youtube.com/c/DelfossePascal" target="_blank" rel="noopener">YouTube</a></li>
  </ul>
</nav>
<header class="toolbar">
  <button id="btn-musique" type="button">♫ Musique</button>
  <button id="btn-videos" type="button">▶ Vidéos à la suite</button>
  <button id="btn-police" type="button">Aa Calligraphie</button>
  <a id="btn-accueil" href="{racine}index.html">⌂ Accueil</a>
  <button id="btn-themes" type="button" aria-expanded="false" aria-controls="panneau-themes">◐ Thèmes</button>
  <div id="panneau-themes" hidden></div>
</header>
"""


def ecrire(rel, contenu):
    with open(os.path.join(RACINE, rel), "w", encoding="utf-8", newline="\n") as f:
        f.write(contenu)


def pagination(n, total):
    if total <= 1: return ""
    nom = lambda i: "index.html" if i == 1 else f"page-{i}.html"
    h = ['<nav class="pagination" aria-label="Pagination">']
    h.append(f'<a href="{nom(n - 1)}">‹ Précédent</a>' if n > 1 else '<span class="inactif">‹ Précédent</span>')
    for i in range(1, total + 1):
        h.append(f'<span aria-current="page">{i}</span>' if i == n else f'<a href="{nom(i)}">{i}</a>')
    h.append(f'<a href="{nom(n + 1)}">Suivant ›</a>' if n < total else '<span class="inactif">Suivant ›</span>')
    return "".join(h) + "</nav>"


def scanner():
    dossiers = []
    for d in sorted(os.listdir(RACINE)):
        p = os.path.join(RACINE, d)
        if d in IGNORE or d.startswith(".") or not os.path.isdir(p): continue
        medias = [(f, type_de(f), os.path.getsize(os.path.join(p, f))) for f in sorted(os.listdir(p))
                  if not f.startswith(".") and type_de(f) and os.path.isfile(os.path.join(p, f))]
        # Les plus longs (audio/vidéo) d'abord, sans tenir compte du numéro du fichier.
        medias.sort(key=lambda m: -duree(d, m[0]) if m[1] in ("video", "audio") else 0)
        if medias: dossiers.append((d, medias))
    with open(CACHE_DUREES, "w", encoding="utf-8") as f: json.dump(DUREES, f, ensure_ascii=False)
    return dossiers


def page_dossier(d, medias, produites):
    titre = TITRES.get(d, d.replace("_", " "))
    pages = [medias[i:i + PAR_PAGE] for i in range(0, len(medias), PAR_PAGE)]
    ancres = {}
    for n, lot in enumerate(pages, 1):
        fichier = "index.html" if n == 1 else f"page-{n}.html"
        audio = all(t == "audio" for _, t, _ in lot)
        cls = "liste-audio" if audio else ("medias " + MISES[(n - 1) % len(MISES)]).strip()
        cartes = []
        for f, t, o in lot:
            ident = "m-" + os.path.splitext(f)[0].replace(" ", "-").replace("(", "").replace(")", "")
            ancres[f] = f"{d}/{fichier}#{ident}"
            src = quote(f)
            if t == "video":
                mini = "../" + miniature(f)
                corps = (f'<video controls preload="metadata" poster="{mini}" src="{src}"></video>'
                         f'<div class="infos"><b>{e(f)}</b>{taille(o)} · <span class="dim">…</span></div>'
                         f'<button type="button" class="agrandir" data-lb="{src}" data-nom="{e(f)}" data-poster="{mini}">⤢ Agrandir</button>')
            elif t == "audio":
                corps = (f'<span class="disque" aria-hidden="true"></span><div><div class="infos"><b>{e(f)}</b>{taille(o)} · durée <span class="dim">…</span></div>'
                         f'<audio controls preload="metadata" src="{src}"></audio></div>')
            else:
                corps = (f'<img loading="lazy" src="{src}" alt="{e(f)}" data-lb="{src}" data-nom="{e(f)}">'
                         f'<div class="infos"><b>{e(f)}</b>{taille(o)}</div>')
            cartes.append(f'<article class="media" id="{ident}">{corps}</article>')
        nb = {t: sum(1 for _, x, _ in medias if x == t) for t in ("video", "audio", "image")}
        resume = ", ".join(f"{v} {k if k != 'video' else 'vidéo'}{'s' if v > 1 else ''}" for k, v in nb.items() if v)
        intro = ("Cliquez ▶ pour lire une vidéo sur place, ou « ⤢ Agrandir » pour la visionneuse plein écran "
                 "(flèches ← → pour passer à la suivante, Échap pour fermer)." if not audio else
                 "Écoutez chaque morceau ici, ou ouvrez le lecteur ♫ Musique : il reste ouvert pendant que vous naviguez.")
        pag = pagination(n, len(pages))
        ecrire(f"{d}/{fichier}", tete(f"{titre} — page {n}", "../", f"{titre} : {resume}") + menus("../") + f"""<main>
<div class="entete"><h1>{e(titre)}</h1><p class="sous">{resume} · page {n} / {len(pages)}</p><div class="laser"></div></div>
<p class="presentation">{intro}</p>
{pag}
<section class="{cls}" aria-label="Médias">
{chr(10).join(cartes)}
</section>
{pag}
</main>
</body>
</html>
""")
        produites.append((f"{d}/{fichier}", len(lot)))
    return ancres


def main():
    dossiers = scanner()
    produites, ancres, toutes_videos, audios = [], {}, [], []
    for d, medias in dossiers:
        ancres.update({(d, k): v for k, v in page_dossier(d, medias, produites).items()})
        toutes_videos += [(d, f) for f, t, _ in medias if t == "video"]
        audios += [(d, f) for f, t, _ in medias if t == "audio"]

    # Données de la pellicule défilante (bas de page) : les 44 vidéos les plus longues
    choix = toutes_videos[:44]
    donnees = [{"n": os.path.splitext(f)[0], "m": miniature(f), "u": quote(ancres[(d, f)], safe="/#")} for d, f in choix]
    ecrire("_site/donnees.js", "/* Généré par generer.py — données de la pellicule défilante */\nwindow.DONNEES_PELLICULE = "
           + json.dumps(donnees, ensure_ascii=False, indent=0) + ";\n")

    # Accueil
    total = sum(len(m) for _, m in dossiers)
    octets = sum(o for _, m in dossiers for _, _, o in m)
    haut = "".join(f'<a class="carte-film" href="{quote(ancres[(d, f)], safe="/#")}"><span class="vignette"><img loading="lazy" src="{miniature(f)}" alt="Miniature {e(f)}"></span>'
                   f'<span class="nom">{e(os.path.splitext(f)[0])}</span></a>' for d, f in toutes_videos[:24])
    cases = []
    for d, medias in dossiers:
        vids = [f for f, t, _ in medias if t == "video"]
        imgs = [f for f, t, _ in medias if t == "image"]
        if vids:
            fond = '<span class="mosaique">' + "".join(f'<img loading="lazy" src="{miniature(f)}" alt="">' for f in vids[:6]) + "</span>"
        elif imgs:
            fond = f'<span class="mosaique" style="grid-template-columns:1fr"><img src="{quote(d)}/{quote(imgs[0])}" alt=""></span>'
        else:
            fond = '<span class="degrade"></span>'
        nb = len(medias)
        genre = "vidéos" if vids else ("morceaux" if all(t == "audio" for _, t, _ in medias) else "médias")
        cases.append(f'<a class="case-dossier{" large" if len(vids) > 100 else ""}" href="{quote(d)}/index.html">{fond}'
                     f'<span class="legende"><strong>{e(TITRES.get(d, d))}</strong><span>{nb} {genre} · {taille(sum(o for _, _, o in medias))}</span></span></a>')
    ecrire("index.html", tete("Piano en vidéo — accueil", "./", "Galerie hors-ligne de vidéos de piano et de musiques") + menus("./") + f"""<main>
<div class="entete"><h1>Piano en vidéo</h1><p class="sous">Galerie locale · claviers, lumière et musique</p><div class="laser"></div></div>
<div class="presentation">
<p>Ce site rassemble <strong>{total} médias</strong> répartis dans <strong>{len(dossiers)} dossiers</strong> ({taille(octets)} au total) :
{len(toutes_videos)} vidéos de piano au format vertical et {len(audios)} morceaux de musique.</p>
<p>Ouvrez un dossier ci-dessous, ou lancez le lecteur <strong>♫ Musique</strong> : il reste ouvert dans sa propre fenêtre pendant toute la visite.
Le bouton <strong>◐ Thèmes</strong> propose 23 ambiances, et <strong>Aa</strong> change la police.</p>
</div>
<h2 class="pellicule-titre">Les dossiers</h2>
<div class="grille-dossiers">{"".join(cases)}</div>
<h2 class="pellicule-titre">Copeaux de pellicule</h2>
<div class="pellicule" aria-label="Sélection de vidéos (molette ou flèches pour défiler)">{haut}</div>
</main>
</body>
</html>
""")
    produites.insert(0, ("index.html", total))

    # Lecteurs en fenêtre indépendante : musique et vidéos enchaînées (même lecteur.js)
    lecteur("_site/musique.html", "♫ Lecteur", "Lecteur de musique", audios, '<audio id="audio" preload="metadata"></audio>', "Aucune musique dans ce dossier")
    lecteur("_site/videos.html", "▶ Vidéos à la suite", "Lecteur vidéo enchaîné", toutes_videos,
            '<video id="video" preload="metadata" playsinline></video>', "Aucune vidéo dans ce dossier")
    for p, n in produites: print(f"{p}\t{n} médias")


def lecteur(rel, titre, desc, fichiers, element, vide):
    # Ordre reçu = du plus long au plus court ; "o" (durée en s) sert de poids à l'aléatoire.
    playlist = [{"t": os.path.splitext(f)[0], "s": "../" + quote(d) + "/" + quote(f), "o": round(duree(d, f)), "z": mmss(duree(d, f))} for d, f in fichiers]
    ecrire(rel, tete(f"{titre} — Piano en vidéo", "../", desc) + f"""<body>
<main class="lecteur">
<h1>{titre}</h1>
<p class="piste" id="piste" aria-live="polite">{"Choisissez dans la liste ou appuyez sur ▶ : tout s’enchaîne ensuite" if playlist else vide}</p>
{element}
<input type="range" id="progres" min="0" max="1000" value="0" aria-label="Progression">
<div class="temps"><span id="t-cur">0:00</span><span id="t-tot">0:00</span></div>
<div class="commandes">
<button type="button" id="b-prec" aria-label="Précédent">⏮</button><button type="button" id="b-lire" aria-label="Lecture">▶</button><button type="button" id="b-suiv" aria-label="Suivant">⏭</button>
<button type="button" id="b-alea" aria-pressed="false" aria-label="Aléatoire">🔀</button><button type="button" id="b-rep" aria-pressed="false" aria-label="Répéter la liste">🔁</button>
</div>
<label>Volume <input type="range" id="volume" min="0" max="1" step="0.05" value="1"></label>
<ol id="liste"></ol>
</main>
<script>window.PLAYLIST = {json.dumps(playlist, ensure_ascii=False)};</script>
<script src="lecteur.js" defer></script>
</body>
</html>
""")


if __name__ == "__main__":
    main()
