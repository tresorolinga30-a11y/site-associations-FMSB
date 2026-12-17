// Affichage propre à chaque page
const ST = { terminee: ["Élection terminée", "done"], a_venir: ["Élection à venir", "soon"], aucune: ["Pas d'élection prévue", "none"] };
const DOM = { pharmacie: "Pharmacie", buccodentaire: "Buccodentaire", medecine: "Médecine générale", culturel: "Culturel", solidarite: "Solidarité", autre: "Autre" };
const badge = a => { const [t, c] = ST[a.election.statut] || ST.aucune; return `<span class="badge ${c}">${t}</span>`; };
const avatar = (src, nom, cls = "av") => src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy">` : `<div class="${cls}">${esc(initials(nom))}</div>`;
const days = d => Math.ceil((new Date(d + "T12:00:00") - new Date()) / 864e5);
const none = t => `<p class="empty">${t}</p>`;
const assoUrl = id => `association.html?id=${encodeURIComponent(id)}`;

const cardAsso = a => `<a class="card asso" href="${assoUrl(a.id)}"><div class="cb">${avatar(a.logo, a.sigle || a.nom, "av sm")}
  <h3>${esc(a.nom)}</h3><p class="meta">${esc(DOM[a.domaine] || "")}</p>${badge(a)}<p>${esc(a.description)}</p></div></a>`;
const cardAct = a => { const up = (a.date || "") >= today; return `<article class="card ${up ? "up" : "past"}">
  ${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy">` : ""}
  <div class="cb"><span class="tag">${up ? "À venir" : "Passée"}</span><h3>${esc(a.titre)}</h3>
  ${a.assoNom ? `<p class="meta"><a href="${assoUrl(a.assoId)}">${esc(a.assoNom)}</a></p>` : ""}
  <p class="meta">${fmt(a.date)}, ${esc(a.lieu || "lieu à confirmer")}</p><p>${esc(a.description)}</p></div></article>`; };
const person = m => `<article class="person">${avatar(m.photo, m.nom)}<h3>${esc(m.nom)}</h3><p>${esc(m.poste)}</p>${m.mandat ? `<p class="meta">Mandat ${esc(m.mandat)}</p>` : ""}</article>`;
const postes = e => (e.postes || []).map(p => `<div class="poste"><h3>${esc(p.intitule)}</h3>
  ${e.statut === "terminee" && p.elu ? `<p class="elu">Élu(e) : <strong>${esc(p.elu)}</strong></p>` : ""}
  <p class="meta">${e.statut === "terminee" ? "Candidats" : "Candidats en lice"}</p>
  <ul class="chips">${(p.candidats || []).map(c => `<li>${esc(c.nom)}</li>`).join("") || "<li>Candidature à venir</li>"}</ul></div>`).join("");

const views = {
  index(app, data) {
    const doms = [...new Set(data.map(a => a.domaine))];
    app.innerHTML = `<section class="hero"><div class="wrap"><span class="caps c1"></span><span class="caps c2"></span>
      <h1>Les associations de la faculté</h1><p class="lead">Découvrez chaque association, son bureau, ses activités et ses élections.</p>
      <p><a class="btn" href="activites.html">Voir toutes les activités</a></p></div></section>
      <section class="wrap sec"><input id="q" class="search" type="search" placeholder="Chercher une association" aria-label="Chercher une association">
      <div class="filters" role="group" aria-label="Filtrer"><button class="on" data-f="all">Toutes</button>${doms.map(d => `<button data-f="${esc(d)}">${esc(DOM[d] || d)}</button>`).join("")}</div>
      <div class="grid" id="list"></div></section>`;
    let f = "all";
    const show = () => { const q = $("#q").value.toLowerCase();
      $("#list").innerHTML = data.filter(a => (f === "all" || a.domaine === f) && (a.nom + " " + (a.sigle || "")).toLowerCase().includes(q)).map(cardAsso).join("") || none("Aucune association ne correspond.");
    };
    $("#q").oninput = show;
    document.querySelectorAll(".filters button").forEach(b => b.onclick = () => { f = b.dataset.f;
      document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b)); show(); });
    show();
  },

  activites(app, data) {
    const all = data.flatMap(a => a.activites.map(x => ({ ...x, assoId: a.id, assoNom: a.nom })))
      .sort((x, y) => (y.date || "").localeCompare(x.date || ""));
    app.innerHTML = `<section class="wrap sec"><h1>Activités</h1>
      <label class="lbl" for="asso">Association</label>
      <select id="asso" class="search"><option value="all">Toutes les associations</option>${data.map(a => `<option value="${esc(a.id)}">${esc(a.nom)}</option>`).join("")}</select>
      <div class="filters" role="group" aria-label="Période"><button class="on" data-f="all">Toutes</button><button data-f="up">À venir</button><button data-f="past">Passées</button></div>
      <div class="grid" id="list"></div></section>`;
    let f = "all";
    const pre = new URLSearchParams(location.search).get("asso");
    if (pre && data.some(a => a.id === pre)) $("#asso").value = pre;
    const show = () => { const s = $("#asso").value;
      $("#list").innerHTML = all.filter(a => (s === "all" || a.assoId === s) && (f === "all" || (f === "up") === ((a.date || "") >= today))).map(cardAct).join("") || none("Aucune activité à afficher.");
    };
    $("#asso").onchange = show;
    document.querySelectorAll(".filters button").forEach(b => b.onclick = () => { f = b.dataset.f;
      document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b)); show(); });
    show();
  },

  association(app, data) {
    const a = data.find(x => x.id === new URLSearchParams(location.search).get("id"));
    if (!a) { app.innerHTML = `<section class="wrap sec"><h1>Association introuvable</h1>${none("Ce lien ne correspond à aucune association.")}<p><a class="btn" href="index.html">Voir la liste</a></p></section>`; return; }
    document.title = a.nom + " · Associations de la faculté";
    const e = a.election, acts = [...a.activites].sort((x, y) => (y.date || "").localeCompare(x.date || ""));
    const left = e.date ? days(e.date) : null;
    let elec;
    if (e.statut === "a_venir") elec = `<p class="banner static"><strong>${fmt(e.date)}</strong><span>${esc(e.lieu)}${left >= 0 ? `, dans ${left} jour${left > 1 ? "s" : ""}` : ""}</span></p><div class="postes">${postes(e)}</div>` +
      (e.formulaire ? `<p><a class="btn dark" href="${esc(e.formulaire)}" target="_blank" rel="noopener">Ouvrir le bulletin de vote</a></p>` : none("Le vote n'est pas encore ouvert."));
    else if (e.statut === "terminee") elec = `<p class="meta">Élection du ${fmt(e.date)}</p><div class="postes">${postes(e) || none("Résultats non publiés.")}</div>`;
    else elec = none("Aucune élection n'est programmée pour le moment.");
    app.innerHTML = `<section class="wrap sec"><div class="head">${avatar(a.logo, a.sigle || a.nom, "av lg")}<div><h1>${esc(a.nom)}</h1><p class="meta">${esc(DOM[a.domaine] || "")}</p>${badge(a)}</div></div>
      <p class="lead">${esc(a.description)}</p>${a.contact ? `<p>Contact : <a href="mailto:${esc(a.contact)}">${esc(a.contact)}</a></p>` : ""}
      <h2>Activités</h2><div class="grid">${acts.map(cardAct).join("") || none("Aucune activité enregistrée.")}</div>
      <p><a href="activites.html?asso=${encodeURIComponent(a.id)}">Filtrer les activités de cette association</a></p>
      <h2>Bureau actuel</h2><div class="grid p">${a.equipe.filter(m => m.actuel).map(person).join("") || none("Bureau non renseigné.")}</div>
      <h2>Élections</h2>${elec}
      <h2>Anciens responsables</h2><div class="grid p">${a.equipe.filter(m => !m.actuel).map(person).join("") || none("Aucun ancien responsable enregistré.")}</div>
      <p><a href="index.html">← Toutes les associations</a></p></section>`;
  },

  elections(app, data) {
    const by = s => data.filter(a => a.election.statut === s);
    const row = a => `<a class="banner" href="${assoUrl(a.id)}"><strong>${esc(a.nom)}</strong><span>${fmt(a.election.date)}${a.election.lieu ? ", " + esc(a.election.lieu) : ""}</span></a>`;
    const up = by("a_venir").sort((x, y) => (x.election.date || "9").localeCompare(y.election.date || "9"));
    const done = by("terminee").sort((x, y) => (y.election.date || "").localeCompare(x.election.date || ""));
    app.innerHTML = `<section class="wrap sec"><h1>Élections</h1>
      <h2>À venir</h2><div class="stack">${up.map(row).join("") || none("Aucune élection programmée.")}</div>
      <h2>Déjà tenues</h2><div class="stack">${done.map(row).join("") || none("Aucune élection terminée.")}</div>
      <h2>Sans élection prévue</h2><ul class="chips">${by("aucune").map(a => `<li><a href="${assoUrl(a.id)}">${esc(a.sigle || a.nom)}</a></li>`).join("") || "<li>Aucune</li>"}</ul></section>`;
  },

  apropos(app) {
    app.innerHTML = `<section class="wrap sec"><h1>À propos</h1>
      <p class="lead">Ce site rassemble les associations de la faculté. Il est géré par un administrateur qui valide chaque information avant publication.</p>
      <h2>Une erreur ou une mise à jour ?</h2><p>Écrivez à <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> en précisant l'association concernée.</p></section>`;
  }
};

(async () => {
  const app = $("#app");
  if (page === "apropos") return views.apropos(app);
  const data = await loadData();
  if (!data) { app.innerHTML = `<section class="wrap sec"><h1>Données indisponibles</h1>${none("Le fichier de données est introuvable ou contient une erreur. Ouvrez le site avec Live Server, ou réessayez plus tard.")}</section>`; return; }
  views[page](app, data);
})();
