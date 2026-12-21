const ModeleDecisions = {
  async lister() {
    const rep = await fetch("/api/decisions");
    if (!rep.ok) {
      throw new Error("Chargement impossible (code " + rep.status + ")");
    }
    return rep.json();
  },

  async decider(id, donnees) {
    const rep = await fetch("/api/decisions/" + encodeURIComponent(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donnees)
    });
    let corps = {};
    try { corps = await rep.json(); } catch (e) { /* corps vide */ }
    return { ok: rep.ok, code: rep.status, corps: corps };
  }
};
