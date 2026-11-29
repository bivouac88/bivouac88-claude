
const fs = require("fs");
const path = require("path");

const TSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTnGbWpwSh3bQG1tCT5qwNnDsqBeuIRSjRuRbPv62sh9TUwCe9x4z6Z5m58SH0V2Kez5l6Q8WoMt_Ol/pub?gid=634911152&single=true&output=tsv";

const OUTPUT_PATH = "assistant-bivouac88/data/niamh-data.json";

// Lignes dont la VALEUR ne doit jamais quitter le classeur.
// - Position (règle de sécurité : une étape de retard, toujours) :
//   Niamh répond à partir de la dernière étape publiée par l'API.
// - Chiffres du voyage et date : calculés dans le navigateur à partir
//   des mêmes totaux que le reste du site, pour ne jamais diverger.
// Les formulations (colonne C) sont gardées : elles servent à
// reconnaître la question. La réponse perso (colonne D) est retirée
// pour les lignes de position, car elle pourrait citer un lieu.
const POSITION_KEYS = new Set([
  "region_actuelle",
  "pays_actuel",
  "poi_du_moment"
]);

const COMPUTED_KEYS = new Set([
  "jour_actuel",
  "date_actuelle",
  "km_total_parcouru",
  "km_total_prévu",
  "denivele_cumule",
  "jours_velo"
]);

async function run() {
  const response = await fetch(TSV_URL);

  if (!response.ok) {
    throw new Error(`Échec du téléchargement : ${response.status}`);
  }

  const content = await response.text();
  const lines = content
    .replace(/\r/g, "")
    .split("\n")
    .filter(line => line.trim());

const data = {};
const questions = {};
const responses = {};

  // Première ligne = en-têtes du tableau
  for (const line of lines.slice(1)) {
const [
  rawKey,
  rawValue = "",
  rawQuestions = "",
  rawResponse = ""
] = line.split("\t");
    
    const key = rawKey?.trim();
    const value = rawValue.trim();

    if (!key) continue;

    // Une vraie clé est un identifiant en minuscules (« region_actuelle »).
    // Le classeur contient aussi des lignes dont la 1re colonne porte une
    // valeur (« Eghezée », « Belgique », une date…) : elles sortaient
    // comme clés et révélaient la position. Elles sont ignorées.
    if (!/^[a-z][a-z0-9_àâçéèêëîïôûùüœ]*$/.test(key)) continue;

    const masked = POSITION_KEYS.has(key) || COMPUTED_KEYS.has(key);

    data[key] = masked ? "" : value;

    // Les formulations sont séparées par des points-virgules
    const formulations = rawQuestions
      .split(";")
      .map(item => item.trim())
      .filter(Boolean);

    if (formulations.length) {
      questions[key] = formulations;
    }
    // Réponse personnalisée complète (colonne D)
const responseText = rawResponse.trim();

if (responseText && !POSITION_KEYS.has(key)) {
  responses[key] = responseText;
}
  }

// Catalogue des formulations reconnues par Niamh
data._questions = questions;

// Réponses personnalisées complètes
data._responses = responses;

  data._updatedAt = new Date().toISOString();

  fs.mkdirSync(path.dirname(OUTPUT_PATH), {
    recursive: true
  });

  fs.writeFileSync(
    OUTPUT_PATH,
    JSON.stringify(data, null, 2)
  );

  console.log(
    `Écrit ${Object.keys(data).length} champs dans ${OUTPUT_PATH}`
  );
  console.log(
    `${Object.keys(questions).length} champs disposent de formulations.`
  );
}

run().catch(error => {
  console.error(error);
  process.exit(1);
});
