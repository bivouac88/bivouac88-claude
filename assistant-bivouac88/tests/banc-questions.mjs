// Banc d'essai du cerveau de Niamh, sans navigateur :
//   node assistant-bivouac88/tests/banc-questions.mjs
// Pose chaque question de banc-questions.json au moteur (engine.js) avec
// les vraies données (knowledge.json, bibliotheque.json) et des totaux de
// voyage fictifs, puis affiche le type de réponse et son début.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.join(ici, "..");
const lire = f => JSON.parse(fs.readFileSync(path.join(racine, f), "utf8"));

const k = await import(path.join(racine, "js/knowledge.js"));
const { createEngine } = await import(path.join(racine, "js/engine.js"));

const base = lire("data/knowledge.json");

// Totaux fictifs, au format de l'API ?public=1.
const trip = {
  totaux: { jours: 47, jours_faits: 1, km_total: 2202.8, km_faits: 61.2, km_restants: 2141.6, denivele_total: 20000, denivele_fait: 540 },
  etapes: [
    { jour: 1, depart: "Départ", arrivee: "Arrivée 1", fait: true, km: 61.2, denivele: 540,
      note: { commentaire: "Première nuit, il a plu dans la tente.", avis: "Dur mais génial." },
      meteo: { tmin: 8, tmax: 14, pluie: 6.2, vent: 25 } },
    { jour: 2, depart: "Arrivée 1", arrivee: "Arrivée 2", fait: false }
  ]
};

const biblio = lire("data/bibliotheque.json");
const fromSheet = [
  ...k.buildComputedIntents(trip),
  ...k.buildLibraryIntents(biblio, trip),
  ...k.buildDailyIntents(trip)
];
const ids = new Set(fromSheet.map(i => i.id));
const knowledge = { ...base, pages: biblio.pages || {}, tripData: trip, intents: [...base.intents.filter(i => !ids.has(i.id)), ...fromSheet] };

const questions = JSON.parse(fs.readFileSync(path.join(ici, "banc-questions.json"), "utf8"));
let secours = 0;

for (const q of questions) {
  const r = await createEngine(knowledge).ask(q);
  if (r?.type === "fallback") secours++;
  console.log(q.padEnd(40), "=>", `${r?.type} | ${String(r?.text).slice(0, 110)}`);
}

console.log(`\n${secours} réponse(s) de secours sur ${questions.length}.`);
