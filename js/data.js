// Lecture et vérification des données. Si le JSON est cassé, la page affiche un message au lieu de rester blanche.
async function loadData() {
  try {
    const r = await fetch("content/associations.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const j = await r.json();
    if (!Array.isArray(j.associations)) throw new Error("format");
    return j.associations.filter(a => a && a.id && a.nom).map(a => ({
      ...a, activites: a.activites || [], equipe: a.equipe || [],
      domaine: a.domaine || "autre", election: { statut: "aucune", postes: [], ...(a.election || {}) }
    }));
  } catch (e) { console.error("Données illisibles :", e); return null; }
}
