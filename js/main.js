// Config générale + outils + en-tête/pied de page
const SITE = { nom: "Associations de la FMSB", sigle: "Assos", email: "tresorolinga30@gmail.com" };
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = d => d ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "Date à confirmer";
const today = new Date().toISOString().slice(0, 10);
const initials = n => String(n).split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const page = document.body.dataset.page;

const links = [["index", "Associations"], ["activites", "Activités"], ["elections", "Élections"], ["apropos", "À propos"]];
const cur = page === "association" ? "index" : page;
$("#hdr").innerHTML = `<header class="top"><div class="wrap bar">
  <a class="logo" href="index.html"><span class="pill" aria-hidden="true"></span>${esc(SITE.sigle)}</a>
  <button class="burger" aria-label="Menu" aria-expanded="false">Menu</button>
  <nav id="nav">${links.map(([p, t]) => `<a href="${p}.html" ${p === cur ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
</div></header>`;
$("#ftr").innerHTML = `<footer class="foot"><div class="wrap"><p><strong>${esc(SITE.nom)}</strong></p>
  <p>Une erreur ? <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p></div></footer>`;
const burger = $(".burger"), nav = $("#nav");
burger.onclick = () => burger.setAttribute("aria-expanded", nav.classList.toggle("open"));
