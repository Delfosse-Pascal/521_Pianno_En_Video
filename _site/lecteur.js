/* Lecteur musique / vidéo — playlist dans window.PLAYLIST (générée). Aucun démarrage automatique à l'ouverture. */
"use strict";
document.addEventListener("DOMContentLoaded", function () {
  var $ = function (id) { return document.getElementById(id); };
  var L = window.PLAYLIST || [], a = $("audio") || $("video");
  var i = 0, alea = false, rep = false, liste = $("liste");
  var fmt = function (s) { if (!isFinite(s)) return "0:00"; s = Math.floor(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  if (!L.length) { ["b-prec", "b-lire", "b-suiv", "b-alea", "b-rep"].forEach(function (b) { $(b).disabled = true; }); return; }
  L.forEach(function (p, k) {
    var li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = (k + 1) + ". " + p.t + (p.z ? " — " + p.z : "");
    b.addEventListener("click", function () { charger(k); a.play(); }); li.appendChild(b); liste.appendChild(li);
  });
  function charger(k) {
    i = (k + L.length) % L.length; a.src = L[i].s; $("piste").textContent = L[i].t;
    liste.querySelectorAll("button").forEach(function (b, n) { b.classList.toggle("actif", n === i); });
  }
  // Aléatoire pondéré par la taille : plus un fichier est gros, plus il a de chances de passer (jamais 2 fois de suite).
  function tirage() {
    var total = 0, k; for (k = 0; k < L.length; k++) if (k !== i) total += L[k].o || 1;
    var r = Math.random() * total;
    for (k = 0; k < L.length; k++) { if (k === i) continue; r -= L[k].o || 1; if (r < 0) return k; }
    return (i + 1) % L.length;
  }
  function suivant() { charger(alea && L.length > 1 ? tirage() : i + 1); a.play(); }
  charger(0); $("piste").textContent = "Prêt : " + L[0].t;
  $("b-lire").addEventListener("click", function () { if (a.paused) a.play(); else a.pause(); });
  $("b-prec").addEventListener("click", function () { charger(i - 1); a.play(); });
  $("b-suiv").addEventListener("click", suivant);
  $("b-alea").addEventListener("click", function () { alea = !alea; this.setAttribute("aria-pressed", String(alea)); });
  $("b-rep").addEventListener("click", function () { rep = !rep; this.setAttribute("aria-pressed", String(rep)); });
  a.addEventListener("play", function () { $("b-lire").textContent = "⏸"; $("b-lire").setAttribute("aria-label", "Pause"); $("piste").textContent = L[i].t; });
  a.addEventListener("pause", function () { $("b-lire").textContent = "▶"; $("b-lire").setAttribute("aria-label", "Lecture"); });
  a.addEventListener("ended", function () { if (i < L.length - 1 || rep || alea) suivant(); });
  a.addEventListener("timeupdate", function () { $("t-cur").textContent = fmt(a.currentTime); if (a.duration) $("progres").value = a.currentTime / a.duration * 1000; });
  a.addEventListener("loadedmetadata", function () { $("t-tot").textContent = fmt(a.duration); });
  $("progres").addEventListener("input", function () { if (a.duration) a.currentTime = this.value / 1000 * a.duration; });
  // Volume à 100 % par défaut (certaines vidéos sont enregistrées très bas, ~ -30 dB) et mémorisé.
  var vol = 1; try { var v = parseFloat(localStorage.getItem("volume")); if (v >= 0.05 && v <= 1) vol = v; } catch (e) { /* file:// */ }
  a.volume = vol; $("volume").value = vol;
  $("volume").addEventListener("input", function () { a.volume = +this.value; try { localStorage.setItem("volume", this.value); } catch (e) { /* file:// */ } });
});
