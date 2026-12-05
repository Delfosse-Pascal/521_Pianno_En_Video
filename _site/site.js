/* Socle commun — menus, thèmes, polices, lightbox, pellicules, curseur animé. */
"use strict";
(function () {
  var THEMES = [
    ["clair", "Clair (ivoire cire)"], ["sombre", "Sombre (cire brûlée)"], ["lavande", "Lavande de Provence"], ["nuit", "Nuit d’encre"],
    ["menthe", "Menthe glacée"], ["foret", "Forêt profonde"], ["coucher", "Coucher de soleil"], ["braise", "Braise"],
    ["lagon", "Lagon"], ["abysses", "Abysses"], ["journal", "Papier journal"], ["ardoise", "Ardoise"],
    ["barbe", "Barbe à papa"], ["neon", "Néon rétro"], ["sable", "Sable du désert"], ["chocolat", "Chocolat chaud"],
    ["citron", "Citron pressé"], ["terminal", "Terminal vert"], ["givre", "Givre nordique"], ["aurore", "Aurore boréale"],
    ["cerise", "Cerise"], ["vin", "Vin de Bourgogne"], ["minuit", "Minuit doré"]
  ];
  var POLICES = [
    ["Calligraphie", '"Segoe Script","Brush Script MT",cursive'], ["Georgia", "Georgia,serif"], ["Segoe UI", '"Segoe UI",Arial,sans-serif'],
    ["Cambria", "Cambria,Georgia,serif"], ["Palatino", '"Palatino Linotype",Palatino,serif'], ["Trebuchet", '"Trebuchet MS",sans-serif'],
    ["Garamond", "Garamond,Georgia,serif"], ["Verdana", "Verdana,sans-serif"], ["Consolas", "Consolas,monospace"]
  ];
  var html = document.documentElement;
  var reduit = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }
  function ecrire(cle, v) { try { localStorage.setItem(cle, v); } catch (e) { /* localStorage bloqué en file:// */ } }
  function indexPolice() { var p = lire("police"); for (var i = 0; i < POLICES.length; i++) if (POLICES[i][0] === p) return i; return 0; }
  function appliquerTheme(id) { html.setAttribute("data-theme", id); }
  function appliquerPolice(i) {
    html.style.setProperty("--police", POLICES[i][1]);
    var b = document.getElementById("btn-police"); if (b) b.textContent = "Aa " + POLICES[i][0];
  }

  // Suivre les changements faits dans une autre fenêtre (lecteur musique ↔ pages)
  window.addEventListener("storage", function (e) {
    if (e.key === "theme" && e.newValue) { appliquerTheme(e.newValue); majPanneau(); }
    if (e.key === "police") appliquerPolice(indexPolice());
  });

  function majPanneau() {
    var t = html.getAttribute("data-theme");
    document.querySelectorAll(".grille-themes button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.theme === t)); });
  }

  function construireMenus() {
    var btnT = document.getElementById("btn-themes"), panneau = document.getElementById("panneau-themes");
    if (btnT && panneau) {
      panneau.innerHTML = "";
      var h = document.createElement("h2"); h.textContent = "Choisissez votre ambiance (" + THEMES.length + " thèmes)";
      var g = document.createElement("div"); g.className = "grille-themes";
      THEMES.forEach(function (t) {
        var b = document.createElement("button"); b.type = "button"; b.dataset.theme = t[0]; b.className = "apercu-" + t[0];
        b.innerHTML = '<span class="pastilles"><i></i><i></i><i></i></span>';
        b.appendChild(document.createTextNode(t[1]));
        b.addEventListener("click", function () { appliquerTheme(t[0]); ecrire("theme", t[0]); majPanneau(); fermer(); btnT.focus(); });
        g.appendChild(b);
      });
      panneau.appendChild(h); panneau.appendChild(g); majPanneau();
      var fermer = function () { panneau.hidden = true; btnT.setAttribute("aria-expanded", "false"); };
      btnT.addEventListener("click", function (e) {
        e.stopPropagation(); var ouvrir = panneau.hidden; panneau.hidden = !ouvrir; btnT.setAttribute("aria-expanded", String(ouvrir));
        if (ouvrir) { var a = panneau.querySelector('[aria-pressed="true"]') || panneau.querySelector("button"); if (a) a.focus(); }
      });
      document.addEventListener("click", function (e) { if (!panneau.hidden && !panneau.contains(e.target)) fermer(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panneau.hidden) { fermer(); btnT.focus(); } });
    }
    var btnP = document.getElementById("btn-police");
    if (btnP) {
      appliquerPolice(indexPolice());
      btnP.addEventListener("click", function () { var i = (indexPolice() + 1) % POLICES.length; ecrire("police", POLICES[i][0]); appliquerPolice(i); });
    }
    fenetre("btn-musique", "musique.html", "lecteurPascal", "width=420,height=640");
    fenetre("btn-videos", "videos.html", "lecteurVideos", "width=480,height=900");
  }
  function fenetre(idBouton, page, nom, dims) {
    var b = document.getElementById(idBouton); if (!b) return;
    b.addEventListener("click", function () {
      var w = window.open("", nom, dims);
      if (!w) { afficherMsgPopup(); return; }
      // Ne recharge pas un lecteur déjà ouvert : la lecture continue.
      var dejaOuvert = false; try { dejaOuvert = w.location.href.indexOf(page) !== -1; } catch (e) { dejaOuvert = true; }
      if (!dejaOuvert) w.location.href = (html.dataset.racine || "./") + "_site/" + page;
      w.focus();
    });
  }
  function afficherMsgPopup() {
    if (document.getElementById("msg-popup")) return;
    var m = document.createElement("p"); m.id = "msg-popup"; m.setAttribute("role", "alert");
    m.textContent = "Autorisez les fenêtres pop-up pour ce site afin d’ouvrir les lecteurs (musique, vidéos).";
    var tb = document.querySelector("header.toolbar"); tb.parentNode.insertBefore(m, tb.nextSibling);
  }

  // Si un script distant (menu.js) déplace le menu, on remet la structure en place.
  function reparerMenus() {
    var nav = document.querySelector("nav.social-menu"), tb = document.querySelector("header.toolbar");
    if (!nav || !tb) return;
    if (document.body.firstElementChild !== nav) document.body.insertBefore(nav, document.body.firstChild);
    // Ordre : menu social, menu distant (menu.js l'injecte DANS notre <header>, on l'en sort), puis la barre de boutons.
    var ancre = nav, menu = document.querySelector("nav.menu");
    if (menu) { nav.parentNode.insertBefore(menu, nav.nextSibling); ancre = menu; }
    if (ancre.nextElementSibling !== tb) nav.parentNode.insertBefore(tb, ancre.nextSibling);
    [nav, tb, nav.querySelector("ul")].forEach(function (el) { if (el) { el.removeAttribute("style"); el.hidden = false; } });
  }

  // ---- Pellicules : molette verticale → horizontal, flèches clavier, inclinaisons ----
  function pellicules() {
    document.querySelectorAll(".carte-film, .mise-film .media, .case-dossier").forEach(function (c) {
      c.style.setProperty("--r", (Math.random() * 4 - 2).toFixed(2) + "deg");
    });
    document.querySelectorAll(".pellicule, .mise-film").forEach(function (p) {
      p.tabIndex = 0;
      p.addEventListener("wheel", function (e) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && p.scrollWidth > p.clientWidth) { p.scrollLeft += e.deltaY; e.preventDefault(); }
      }, { passive: false });
      p.addEventListener("keydown", function (e) {
        if (e.target !== p) return;
        if (e.key === "ArrowRight") { p.scrollBy({ left: 280, behavior: "smooth" }); e.preventDefault(); }
        if (e.key === "ArrowLeft") { p.scrollBy({ left: -280, behavior: "smooth" }); e.preventDefault(); }
      });
    });
  }

  // ---- Pellicule défilante automatique en bas de chaque page ----
  function piedPellicule() {
    var data = window.DONNEES_PELLICULE;
    if (!data || !data.length || !document.querySelector("header.toolbar") || document.querySelector(".pied-pellicule")) return;
    var racine = html.dataset.racine || "./";
    var sec = document.createElement("footer"); sec.className = "pied-pellicule";
    sec.innerHTML = '<h2>Défilé des vidéos</h2>';
    var piste = document.createElement("div"); piste.className = "defile";
    // Liste doublée pour une boucle sans saut (animation translateX -50 %).
    data.concat(data).forEach(function (d, i) {
      var a = document.createElement("a"); a.className = "carte-film"; a.href = racine + d.u; a.title = d.n;
      if (i >= data.length) { a.setAttribute("aria-hidden", "true"); a.tabIndex = -1; }
      a.innerHTML = '<span class="vignette"><img loading="lazy" alt=""></span><span class="nom"></span>';
      a.querySelector("img").src = racine + d.m; a.querySelector("img").alt = i < data.length ? "Miniature " + d.n : "";
      a.querySelector(".nom").textContent = d.n;
      a.style.setProperty("--r", (Math.random() * 4 - 2).toFixed(2) + "deg");
      piste.appendChild(a);
    });
    sec.appendChild(piste);
    var note = document.createElement("p"); note.className = "pied-note"; note.textContent = "Survolez pour mettre en pause · cliquez une miniature pour ouvrir la vidéo";
    sec.appendChild(note);
    document.body.appendChild(sec);
  }

  // ---- Métadonnées lues par le navigateur ----
  function fmtDuree(s) { if (!isFinite(s)) return "?"; s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function metadonnees() {
    document.querySelectorAll(".media video, .media audio").forEach(function (m) {
      var out = m.closest(".media").querySelector(".dim"); if (!out) return;
      var maj = function () {
        out.textContent = m.tagName === "VIDEO" ? m.videoWidth + " × " + m.videoHeight + " · " + fmtDuree(m.duration) : fmtDuree(m.duration);
      };
      if (m.readyState >= 1) maj(); else m.addEventListener("loadedmetadata", maj);
      m.addEventListener("play", function () {
        document.querySelectorAll(".media video, .media audio").forEach(function (o) { if (o !== m) o.pause(); });
        m.closest(".media").classList.add("joue");
      });
      m.addEventListener("pause", function () { m.closest(".media").classList.remove("joue"); });
    });
  }

  // ---- Lightbox (vidéos et images) ----
  function lightbox() {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-lb]"));
    if (!items.length) return;
    var lb = document.createElement("div"); lb.id = "lightbox"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Visionneuse");
    lb.innerHTML = '<button type="button" class="lb-fermer" aria-label="Fermer">×</button><button type="button" class="lb-prec" aria-label="Précédent">←</button>' +
      '<div class="lb-zone"></div><p class="lb-legende"></p><button type="button" class="lb-suiv" aria-label="Suivant">→</button>';
    document.body.appendChild(lb);
    var zone = lb.querySelector(".lb-zone"), leg = lb.querySelector(".lb-legende"), courant = 0, retour = null;
    function montrer(i) {
      courant = (i + items.length) % items.length; var it = items[courant], src = it.getAttribute("data-lb"), nom = it.getAttribute("data-nom") || "";
      zone.innerHTML = ""; var el;
      if (/\.(mp4|webm|mov)$/i.test(src)) { el = document.createElement("video"); el.controls = true; el.autoplay = true; el.poster = it.getAttribute("data-poster") || ""; }
      else { el = document.createElement("img"); el.alt = nom; }
      el.className = "lb-media"; el.src = src; zone.appendChild(el);
      var majLeg = function () {
        var d = el.tagName === "VIDEO" ? el.videoWidth + " × " + el.videoHeight + " · " + fmtDuree(el.duration) : el.naturalWidth + " × " + el.naturalHeight;
        leg.textContent = (courant + 1) + " / " + items.length + " — " + nom + (d.indexOf("0 × 0") === 0 ? "" : " — " + d);
      };
      majLeg(); el.addEventListener(el.tagName === "VIDEO" ? "loadedmetadata" : "load", majLeg);
    }
    function ouvrir(i) {
      retour = document.activeElement;
      document.querySelectorAll(".media video, .media audio").forEach(function (o) { o.pause(); });
      lb.hidden = false; montrer(i); lb.querySelector(".lb-fermer").focus();
    }
    function fermer() { lb.hidden = true; zone.innerHTML = ""; if (retour) retour.focus(); }
    items.forEach(function (it, i) { it.addEventListener("click", function () { ouvrir(i); }); });
    lb.querySelector(".lb-fermer").addEventListener("click", fermer);
    lb.querySelector(".lb-prec").addEventListener("click", function () { montrer(courant - 1); });
    lb.querySelector(".lb-suiv").addEventListener("click", function () { montrer(courant + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === zone) fermer(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") fermer();
      else if (e.key === "ArrowLeft") montrer(courant - 1);
      else if (e.key === "ArrowRight") montrer(courant + 1);
    });
  }

  // ---- Curseur animé : anneau laser pointillé + traînée d'étincelles ----
  function curseur() {
    if (!window.matchMedia || !matchMedia("(pointer: fine)").matches) return;
    var anneau = document.createElement("div"); anneau.id = "curseur-anneau"; anneau.setAttribute("aria-hidden", "true");
    anneau.style.display = "none"; // visible dès le premier mouvement
    document.body.appendChild(anneau); html.classList.add("curseur-actif");
    var cv = null, ctx = null, parts = [];
    if (!reduit) {
      cv = document.createElement("canvas"); cv.id = "curseur-trainee"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
      ctx = cv.getContext("2d");
      var taille = function () { cv.width = innerWidth; cv.height = innerHeight; }; taille(); addEventListener("resize", taille);
    }
    var x = -100, y = -100, ax = -100, ay = -100, tourne = false;
    document.addEventListener("mousemove", function (e) {
      x = e.clientX; y = e.clientY; anneau.style.display = "";
      if (ctx) for (var k = 0; k < 2; k++) parts.push({ x: x + (Math.random() - .5) * 10, y: y + (Math.random() - .5) * 10, vx: (Math.random() - .5) * .8,
        vy: Math.random() * .9 + .2, r: Math.random() * 3.2 + 1.6, v: 1, c: Math.random() < .55 ? "255,42,85" : "255,150,60" });
      if (parts.length > 160) parts.splice(0, parts.length - 160);
      var cible = e.target.closest && e.target.closest("a,button,input,video,audio,[data-lb],label,select");
      anneau.classList.toggle("survol", !!cible);
      if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
    });
    document.addEventListener("mouseleave", function () { anneau.style.display = "none"; });
    document.addEventListener("mousedown", function () { anneau.classList.add("clic"); });
    document.addEventListener("mouseup", function () { setTimeout(function () { anneau.classList.remove("clic"); }, 250); });
    function boucle() {
      ax += (x - ax) * (reduit ? 1 : .35); ay += (y - ay) * (reduit ? 1 : .35);
      anneau.style.transform = "translate(" + ax + "px," + ay + "px)";
      if (ctx) {
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (var i = parts.length - 1; i >= 0; i--) {
          var p = parts[i]; p.x += p.vx; p.y += p.vy; p.v -= .022; p.r *= .985;
          if (p.v <= 0) { parts.splice(i, 1); continue; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fillStyle = "rgba(" + p.c + "," + (p.v * .85).toFixed(3) + ")"; ctx.shadowColor = "rgba(" + p.c + ",1)"; ctx.shadowBlur = 8; ctx.fill();
        }
      }
      if (parts.length || Math.abs(x - ax) > .5 || Math.abs(y - ay) > .5) requestAnimationFrame(boucle); else tourne = false;
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    reparerMenus(); construireMenus(); pellicules(); metadonnees(); lightbox(); piedPellicule(); curseur();
  });
  window.addEventListener("load", function () { reparerMenus(); setTimeout(reparerMenus, 800); });
})();
