// La saison du moment, partagée par le personnage (tenue, character.js)
// et le dialogue (répliques de saison, knowledge.js / engine.js).

export const NOMS_SAISONS = ['printemps', 'ete', 'automne', 'hiver'];

// Premier jour de chaque saison (mois, jour). Pour changer de calendrier,
// ex. saisons météo (1er mars, 1er juin…), il suffit de modifier ces dates.
export const DEBUT_SAISONS = [
  { saison: 'printemps', mois: 3, jour: 20 },
  { saison: 'ete', mois: 6, jour: 21 },
  { saison: 'automne', mois: 9, jour: 22 },
  { saison: 'hiver', mois: 12, jour: 21 },
];

export function saisonDuJour(date = new Date()) {
  const aujourdHui = (date.getMonth() + 1) * 100 + date.getDate();
  let saison = 'hiver'; // du 1er janvier au début du printemps
  for (const debut of DEBUT_SAISONS) {
    if (aujourdHui >= debut.mois * 100 + debut.jour) saison = debut.saison;
  }
  return saison;
}

// Forcer une saison pour tester : ?saison=hiver dans l'adresse de la page.
export function saisonDemandee() {
  const recherche = typeof location !== 'undefined' ? location.search : '';
  const forcee = new URLSearchParams(recherche).get('saison');
  if (forcee && NOMS_SAISONS.includes(forcee)) return forcee;
  return saisonDuJour();
}
