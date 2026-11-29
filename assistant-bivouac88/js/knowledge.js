export async function loadKnowledge() {
  const knowledgeUrl = new URL("../data/knowledge.json", import.meta.url);
  const niamhDataUrl = new URL("../data/niamh-data.json", import.meta.url);
  const voyageApiUrl = "https://script.google.com/macros/s/AKfycbyptX2-OXsxh8yXqk9Hi_ygvcxP1_4vD0AT-KzZPcTFzR9AfEKHbQnBvgi3Pvw5a-LL/exec?public=1";
  // Chargement de la base de connaissances habituelle
  const response = await fetch(knowledgeUrl, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(
      `Impossible de charger la base de connaissances : ${response.status}`
    );
  }

  const knowledge = await response.json();

  // Chargement des données provenant de l'onglet Google Sheets autorisé
  try {
    const dataResponse = await fetch(niamhDataUrl, {
      cache: "no-store"
    });

    if (!dataResponse.ok) {
      throw new Error(`Erreur HTTP ${dataResponse.status}`);
    }

    knowledge.liveData = await dataResponse.json();

  } catch (error) {
    console.warn(
      "[Niamh] Impossible de charger les données du voyage :",
      error
    );

    knowledge.liveData = {};
  }

  // Pont : transforme les lignes du Google Sheet en intents compris
  // par le moteur intelligent (synonymes, fautes de frappe, contexte...)
  const sheetIntents = buildIntentsFromLiveData(knowledge.liveData);

  // Chargement des totaux et des étapes depuis la source publique du site
  try {
    const voyageResponse = await fetch(voyageApiUrl, {
      cache: "no-store"
    });

    if (!voyageResponse.ok) {
      throw new Error(`Erreur HTTP ${voyageResponse.status}`);
    }

    const voyageData = await voyageResponse.json();

    if (!voyageData.totaux || !Array.isArray(voyageData.etapes)) {
      throw new Error("Format des données du voyage invalide");
    }

    knowledge.tripData = voyageData;

  } catch (error) {
    console.warn(
      "[Niamh] Impossible de charger les totaux et étapes :",
      error
    );

    knowledge.tripData = {
      totaux: {},
      etapes: []
    };
  }

  // Les questions de position et de chiffres reprennent les formulations
  // du classeur, mais leurs réponses viennent de l'API publique : mêmes
  // chiffres que les pages, et une étape de retard sur la position.
  const computedIntents = buildComputedIntents(
    knowledge.liveData,
    knowledge.tripData
  );

  // Les intentions de knowledge.json (bonjour, ça va, aide, rubriques du
  // site…) restent ; une ligne du classeur portant le même identifiant
  // les remplace. Un ancien filtre les écartait toutes par erreur : Niamh
  // ne répondait plus à « salut » ni à « ça va ».
  const fromSheet = [...sheetIntents, ...computedIntents];
  const sheetIds = new Set(fromSheet.map(i => i.id));

  knowledge.intents = [
    ...(knowledge.intents || []).filter(i => !sheetIds.has(i.id)),
    ...fromSheet
  ];

  return knowledge;
}

// --------------------------------------------------
// RÉPONSES CALCULÉES (position, chiffres, date)
// --------------------------------------------------

// Ces lignes du classeur ne fournissent que des formulations : leur
// valeur est vidée à l'export (scripts/update-niamh-data.js) et ne doit
// jamais servir de réponse. Garder cette liste alignée avec le script.
const COMPUTED_SHEET_KEYS = new Set([
  "region_actuelle",
  "pays_actuel",
  "poi_du_moment",
  "jour_actuel",
  "date_actuelle",
  "km_total_parcouru",
  "km_total_prévu",
  "denivele_cumule",
  "jours_velo"
]);

const fmtNombre = n => Number(n || 0).toLocaleString("fr-FR");

// Dernière étape réalisée. L'API ne renvoie que les étapes publiées et
// la toute prochaine (fait: false) : on ne regarde que les premières.
function derniereEtapeFaite(etapes) {
  const faites = (etapes || []).filter(e => e && e.fait === true);
  return faites.length ? faites[faites.length - 1] : null;
}

function reponsePosition(trip) {
  const etapes = trip?.etapes || [];
  const derniere = derniereEtapeFaite(etapes);

  if (derniere?.arrivee) {
    return `D'après mes parchemins, la dernière étape publiée arrive à ${derniere.arrivee}. ` +
      "Mais le site garde toujours une étape de retard, par sécurité : où on dort vraiment ce soir, c'est un secret. Même pour moi.";
  }

  if (etapes.length) {
    return "Pour l'instant, aucune étape n'est publiée : officiellement, on n'est nulle part. C'est très reposant.";
  }

  return "Je n'arrive pas à joindre mes parchemins pour l'instant. Réessaie dans un moment ?";
}

function reponseChiffres(key, trip) {
  const t = trip?.totaux || {};

  if (t.jours === undefined) {
    return "Je n'arrive pas à joindre les chiffres pour l'instant. Réessaie dans un moment ?";
  }

  switch (key) {
    case "km_total_parcouru":
      return `On a parcouru ${fmtNombre(t.km_faits)} km sur ${fmtNombre(t.km_total)} prévus. Il en reste un peu. Beaucoup. Ne lui dis pas.`;
    case "km_total_prévu":
      return `Le parcours prévu fait ${fmtNombre(t.km_total)} km, en ${fmtNombre(t.jours)} étapes. Pour l'instant : Tito change d'avis plus vite que de chaussettes.`;
    case "denivele_cumule":
      return `On a grimpé ${fmtNombre(t.denivele_fait)} m sur ${fmtNombre(t.denivele_total)} prévus. Moi, je n'ai rien senti.`;
    case "jours_velo":
      return `${fmtNombre(t.jours_faits)} ${t.jours_faits > 1 ? "étapes faites" : "étape faite"} sur ${fmtNombre(t.jours)}. On avance, une sacoche après l'autre.`;
    default:
      return null;
  }
}

function reponseDate(key) {
  const maintenant = new Date();

  if (key === "jour_actuel") {
    const jour = maintenant.toLocaleDateString("fr-FR", { weekday: "long" });
    return `On est ${jour}. Je le sais, j'ai un calendrier dans la tête. Enfin, dans le navigateur.`;
  }

  return `On est le ${maintenant.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  })}.`;
}

// Formulations de base, ajoutées à celles du classeur : la question de
// position doit marcher même si l'onglet n'en propose pas.
const FORMULATIONS_PAR_DEFAUT = {
  region_actuelle: ["où es-tu", "t'es où", "tu es où", "où est tito", "où en est tito", "où êtes-vous", "vous êtes où", "où dormez-vous ce soir", "où dors-tu ce soir"],
  km_total_parcouru: ["combien de km", "combien de kilomètres"],
  jours_velo: ["depuis combien de jours"]
};

export function buildComputedIntents(liveData = {}, trip = {}) {
  const questionCatalog = liveData._questions || {};
  const intents = [];

  for (const key of COMPUTED_SHEET_KEYS) {
    const formulations = [
      ...(questionCatalog[key] || []),
      ...(FORMULATIONS_PAR_DEFAUT[key] || [])
    ];
    if (!formulations.length) continue;

    let answer;

    if (key === "region_actuelle" || key === "pays_actuel" || key === "poi_du_moment") {
      answer = reponsePosition(trip);
    } else if (key === "jour_actuel" || key === "date_actuelle") {
      answer = reponseDate(key);
    } else {
      answer = reponseChiffres(key, trip);
    }

    if (!answer) continue;

    intents.push({
      id: `sheet_${key}`,
      label: key.replace(/_/g, " "),
      keywords: formulations,
      answers: [answer],
      source: "sheet",
      conversational: false
    });
  }

  return intents;
}

// --------------------------------------------------
// PONT : transforme les lignes du Google Sheet en intents
// --------------------------------------------------

const DYNAMIC_PREFIXES = ["message_ouverture_", "description_page_"];

// Clés "structurelles" (politesse, identité de l'IA...), pas de vrais
// sujets de voyage. Elles ne doivent pas être retenues comme "sujet en
// cours" dans la mémoire de contexte. Pour ajouter une nouvelle clé de
// ce type un jour : il suffit de rajouter son nom ici.
const CONVERSATIONAL_SHEET_KEYS = new Set([
  "niamh",
  "role_niamh",
  "conversation",
  "remerciement",
  "au_revoir"
]);

// Formulations ajoutées à celles du classeur pour des questions
// fréquentes qu'il ne prévoit pas encore.
const FORMULATIONS_EN_PLUS = {
  nom_bivouac88: ["pourquoi 88", "pourquoi bivouac88", "ça veut dire quoi 88"],
  pluie: ["il pleut", "tu aimes la pluie"]
};

export function buildIntentsFromLiveData(liveData = {}) {
  const questionCatalog = { ...(liveData._questions || {}) };

  for (const [cle, extra] of Object.entries(FORMULATIONS_EN_PLUS)) {
    if (questionCatalog[cle]) questionCatalog[cle] = [...questionCatalog[cle], ...extra];
  }
  const responses = liveData._responses || {};
  const intents = [];

  for (const [key, formulations] of Object.entries(questionCatalog)) {
    if (!Array.isArray(formulations) || !formulations.length) continue;
    if (DYNAMIC_PREFIXES.some(prefix => key.startsWith(prefix))) continue;
    // Réponse calculée à partir de l'API : voir buildComputedIntents.
    if (COMPUTED_SHEET_KEYS.has(key)) continue;

    const value = liveData[key];
    const customAnswer = responses[key];

    // Clé "dynamique pure" (valeur vide, pas de réponse perso) :
    // on laisse getTripDataAnswer / les données calculées s'en occuper.
    if (!customAnswer && (value === undefined || value === null || value === "")) {
      continue;
    }

    // Dans la colonne D, « {valeur} » est remplacé par la colonne B :
    // la réplique garde le ton de Niamh et la valeur du jour (humeur,
    // petit-déj, anecdote…) se met à jour sans retoucher la phrase.
    const valeurPhrase = String(value || "").trim().replace(/\.{2,}$/, "…");
    // « Une salade » devient « une salade » au milieu de la phrase
    // (sauf un nom propre en majuscules, comme « UE »).
    const valeurMinuscule = /^[A-ZÀ-Ý][a-zà-ÿ]/.test(valeurPhrase)
      ? valeurPhrase[0].toLocaleLowerCase("fr") + valeurPhrase.slice(1)
      : valeurPhrase;
    const valeurPonctuee = /[.!?…]$/.test(valeurMinuscule) || !valeurMinuscule
      ? valeurMinuscule
      : valeurMinuscule + ".";
    const avecValeur = text => text.replace(/\{valeur\}/g, valeurPonctuee);

    const answerVariants = customAnswer
      ? customAnswer.split("||").map(a => avecValeur(a.trim())).filter(Boolean)
      : [`Dans mes parchemins, à « ${key.replace(/_/g, " ")} », il y a : ${value}.`];

    intents.push({
      id: `sheet_${key}`,
      label: key.replace(/_/g, " "),
      keywords: formulations,
      answers: answerVariants,
      source: "sheet",
      conversational: CONVERSATIONAL_SHEET_KEYS.has(key)
    });
  }

  return intents;
}

export function pickAnswer(intent) {
  if (!intent || !Array.isArray(intent.answers) || !intent.answers.length) {
    return "Je n'ai pas encore cette information dans mes sacoches.";
  }

  return intent.answers[
    Math.floor(Math.random() * intent.answers.length)
  ];
}
