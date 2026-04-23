/**
 * MediSmart — Algorithme de Priorisation Clinique
 * Calcul du score de priorité patient selon paramètres vitaux,
 * symptômes, antécédents et état de conscience.
 *
 * Inspiré du Modified Early Warning Score (MEWS) et du Canadian Triage Scale.
 * Robuste aux données manquantes : retourne un score partiel fiable.
 */

// ─── Constantes de pondération ───────────────────────────────────────────────
const WEIGHTS = {
  vitals:      0.40,  // 40% — Constantes vitales (FC, TA, SpO2, T°, FR)
  symptoms:    0.30,  // 30% — Symptômes déclarés et leur sévérité
  history:     0.20,  // 20% — Antécédents et comorbidités
  consciousness: 0.10 // 10% — État neurologique (GCS)
};

const MAX_SCORES = {
  vitals: 40, symptoms: 30, history: 20, consciousness: 10
};

// ─── Niveaux de priorité ─────────────────────────────────────────────────────
export const PRIORITY_LEVELS = {
  CRITIQUE:    { min: 80, max: 100, color: '#FF2D55', label: 'CRITIQUE',    rank: 0 },
  URGENT:      { min: 60, max: 79,  color: '#FF9500', label: 'URGENT',      rank: 1 },
  'SEMI-URGENT': { min: 40, max: 59, color: '#00D4FF', label: 'SEMI-URGENT', rank: 2 },
  'NON-URGENT':  { min: 0,  max: 39, color: '#30D158', label: 'NON-URGENT', rank: 3 },
};

// ─── Calcul score VITAUX ─────────────────────────────────────────────────────
/**
 * Évalue les constantes vitales et retourne un score /40
 * Valeurs nulles → contribution neutralisée (score partiel proportionnel)
 * @param {Object} vitals — { hr, bp, spo2, temp, rr }
 * @returns {{ score: number, details: Object, hasData: boolean }}
 */
export function scoreVitals(vitals = {}) {
  const { hr, bp, spo2, temp, rr } = vitals;
  const details = {};
  let total = 0;
  let maxTotal = 0;

  // Fréquence cardiaque (FC) — max 10 pts
  if (hr != null && !isNaN(hr)) {
    maxTotal += 10;
    if (hr < 40 || hr > 130)    { details.hr = 10; total += 10; }
    else if (hr < 50 || hr > 110) { details.hr = 6; total += 6; }
    else if (hr < 60 || hr > 100) { details.hr = 2; total += 2; }
    else                           { details.hr = 0; }
  } else { details.hr = null; }

  // SpO2 — max 10 pts (critique cardiovasculaire)
  if (spo2 != null && !isNaN(spo2)) {
    maxTotal += 10;
    if (spo2 < 85)       { details.spo2 = 10; total += 10; }
    else if (spo2 < 90)  { details.spo2 = 8;  total += 8;  }
    else if (spo2 < 94)  { details.spo2 = 4;  total += 4;  }
    else                  { details.spo2 = 0;  }
  } else { details.spo2 = null; }

  // Fréquence respiratoire (FR) — max 8 pts
  if (rr != null && !isNaN(rr)) {
    maxTotal += 8;
    if (rr < 8 || rr > 30)      { details.rr = 8; total += 8; }
    else if (rr < 10 || rr > 24) { details.rr = 4; total += 4; }
    else                          { details.rr = 0; }
  } else { details.rr = null; }

  // Température — max 6 pts
  if (temp != null && !isNaN(temp)) {
    maxTotal += 6;
    if (temp < 35 || temp >= 40)     { details.temp = 6; total += 6; }
    else if (temp < 36 || temp >= 38.5) { details.temp = 3; total += 3; }
    else                              { details.temp = 0; }
  } else { details.temp = null; }

  // Pression artérielle — max 6 pts
  if (bp != null && typeof bp === 'string') {
    const [sys, dia] = bp.split('/').map(Number);
    if (!isNaN(sys) && !isNaN(dia)) {
      maxTotal += 6;
      if (sys < 80 || sys > 190 || dia > 120)   { details.bp = 6; total += 6; }
      else if (sys < 90 || sys > 160 || dia > 100) { details.bp = 3; total += 3; }
      else                                          { details.bp = 0; }
    } else { details.bp = null; }
  } else { details.bp = null; }

  // Normalisation proportionnelle si données partielles
  const normalizedScore = maxTotal > 0
    ? Math.round((total / maxTotal) * MAX_SCORES.vitals)
    : 0;

  return {
    score: normalizedScore,
    raw: total,
    maxPossible: maxTotal,
    details,
    hasData: maxTotal > 0
  };
}

// ─── Calcul score SYMPTÔMES ───────────────────────────────────────────────────
/**
 * Évalue la gravité des symptômes déclarés — max 30 pts
 * @param {string} chiefComplaint — texte du motif de consultation
 * @param {number} [painScale=0] — EVA 0–10
 * @returns {{ score: number, matchedKeywords: string[] }}
 */
export function scoreSymptoms(chiefComplaint = '', painScale = 0) {
  if (!chiefComplaint) return { score: 0, matchedKeywords: [] };

  const text = chiefComplaint.toLowerCase();
  const matchedKeywords = [];
  let total = 0;

  const criticalKeywords = [
    { words: ['arrêt cardiaque', 'cardiac arrest'], pts: 30 },
    { words: ['détresse respiratoire', 'dyspnée sévère', 'respiratory distress'], pts: 28 },
    { words: ['coma', 'inconscient', 'convulsions', 'seizure'], pts: 26 },
    { words: ['hémorragie', 'saignement abondant', 'hemorrhage'], pts: 25 },
    { words: ['douleur thoracique', 'chest pain', 'infarctus'], pts: 24 },
    { words: ['ait', 'avc', 'stroke', 'hémiplégie', 'aphasie'], pts: 23 },
    { words: ['choc', 'sepsis', 'shock'], pts: 22 },
  ];

  const urgentKeywords = [
    { words: ['traumatisme crânien', 'head trauma', 'perte de conscience'], pts: 18 },
    { words: ['douleur abdominale aiguë', 'appendicite', 'péritonite'], pts: 16 },
    { words: ['fracture ouverte', 'open fracture'], pts: 15 },
    { words: ['céphalées intenses', 'severe headache'], pts: 12 },
    { words: ['fièvre', 'fever', 'hyperthermie'], pts: 8 },
    { words: ['vomissements', 'nausées', 'vomiting'], pts: 5 },
  ];

  const allKeywords = [...criticalKeywords, ...urgentKeywords];

  for (const entry of allKeywords) {
    for (const word of entry.words) {
      if (text.includes(word)) {
        total = Math.max(total, entry.pts);
        matchedKeywords.push(word);
        break;
      }
    }
  }

  // Bonus EVA douleur (0–10 → 0–5 pts bonus)
  if (painScale > 0 && !isNaN(painScale)) {
    const painBonus = Math.round((Math.min(painScale, 10) / 10) * 5);
    total = Math.min(total + painBonus, MAX_SCORES.symptoms);
  }

  return {
    score: Math.min(total, MAX_SCORES.symptoms),
    matchedKeywords: [...new Set(matchedKeywords)]
  };
}

// ─── Calcul score ANTÉCÉDENTS ─────────────────────────────────────────────────
/**
 * Évalue le poids des antécédents et comorbidités — max 20 pts
 * @param {string[]} conditions — liste des pathologies
 * @param {string[]} allergies — liste des allergies connues
 * @param {number} age — âge du patient
 * @returns {{ score: number, riskFactors: string[] }}
 */
export function scoreHistory(conditions = [], allergies = [], age = 0) {
  const riskFactors = [];
  let total = 0;

  const conditionWeights = {
    // Cardio-vasculaire
    'icc': 8, 'insuffisance cardiaque': 8, 'heart failure': 8,
    'fibrillation auriculaire': 7, 'fa': 7, 'atrial fibrillation': 7,
    'coronaropathie': 7, 'infarctus': 7, 'angor': 6,
    // Respiratoire
    'bpco': 8, 'asthme sévère': 6, 'asthme': 4, 'emphysème': 6,
    // Métabolique
    'diabète type 1': 6, 'diabète type 2': 5, 'diabetes': 5,
    'insuffisance rénale': 7, 'chronic kidney': 7, 'cirrhose': 6,
    // Neurologique
    'épilepsie': 5, 'parkinson': 4, 'alzheimer': 4, 'démence': 4,
    // Oncologie
    'cancer': 7, 'tumeur': 6, 'leucémie': 7, 'lymphome': 6,
    // Anticoagulation
    'anticoagulant': 5, 'warfarine': 5, 'héparine': 4,
    // HTA
    'hta': 4, 'hypertension': 4,
  };

  for (const cond of conditions) {
    const key = (cond || '').toLowerCase();
    for (const [k, pts] of Object.entries(conditionWeights)) {
      if (key.includes(k)) {
        total += pts;
        riskFactors.push(cond);
        break;
      }
    }
  }

  // Allergies connues — risque iatrogénique
  if (allergies && allergies.length > 0) {
    total += Math.min(allergies.length * 2, 6);
    riskFactors.push(`${allergies.length} allergie(s) connue(s)`);
  }

  // Âge — facteur de risque indépendant
  if (age > 0) {
    if (age >= 80)      { total += 5; riskFactors.push('Âge ≥ 80 ans'); }
    else if (age >= 65) { total += 3; riskFactors.push('Âge ≥ 65 ans'); }
    else if (age < 2)   { total += 4; riskFactors.push('Nourrisson < 2 ans'); }
  }

  return {
    score: Math.min(total, MAX_SCORES.history),
    riskFactors: [...new Set(riskFactors)]
  };
}

// ─── Calcul score CONSCIENCE (GCS) ───────────────────────────────────────────
/**
 * Évalue l'état de conscience via GCS — max 10 pts
 * @param {number|null} gcs — Glasgow Coma Scale (3–15)
 * @returns {{ score: number, level: string }}
 */
export function scoreConsciousness(gcs = null) {
  if (gcs == null || isNaN(gcs)) {
    return { score: 0, level: 'Non évalué' };
  }

  const g = Math.max(3, Math.min(15, gcs)); // clamp 3–15

  if (g <= 8)       return { score: 10, level: 'Coma sévère (GCS ≤ 8)' };
  if (g <= 12)      return { score: 7,  level: 'Troubles de conscience (GCS 9–12)' };
  if (g === 13)     return { score: 4,  level: 'Légèrement altéré (GCS 13)' };
  if (g === 14)     return { score: 2,  level: 'Légèrement altéré (GCS 14)' };
  return              { score: 0,  level: 'Éveillé et orienté (GCS 15)' };
}

// ─── Calcul SCORE GLOBAL ──────────────────────────────────────────────────────
/**
 * Calcule le score de priorité global (0–100) et détermine le niveau de priorité.
 * Robuste aux données manquantes : retourne un score partiel si données incomplètes.
 *
 * @param {Object} params
 * @param {Object}   params.vitals         — { hr, bp, spo2, temp, rr }
 * @param {string}   params.chiefComplaint — motif principal de consultation
 * @param {number}   [params.painScale]    — EVA douleur 0–10
 * @param {string[]} [params.conditions]   — antécédents médicaux
 * @param {string[]} [params.allergies]    — allergies connues
 * @param {number}   [params.age]          — âge du patient
 * @param {number}   [params.gcs]          — Glasgow Coma Scale
 *
 * @returns {ScoringResult}
 */
export function calculatePriorityScore({
  vitals = {},
  chiefComplaint = '',
  painScale = 0,
  conditions = [],
  allergies = [],
  age = 0,
  gcs = null,
} = {}) {

  // Calcul de chaque composante
  const vitalsResult       = scoreVitals(vitals);
  const symptomsResult     = scoreSymptoms(chiefComplaint, painScale);
  const historyResult      = scoreHistory(conditions, allergies, age);
  const consciousnessResult = scoreConsciousness(gcs);

  const breakdown = {
    vitals:        vitalsResult.score,
    symptoms:      symptomsResult.score,
    history:       historyResult.score,
    consciousness: consciousnessResult.score,
  };

  // Score global arrondi 0–100
  const totalScore = Math.min(100, Math.round(
    breakdown.vitals +
    breakdown.symptoms +
    breakdown.history +
    breakdown.consciousness
  ));

  // Détermination niveau de priorité
  const priorityLevel = getPriorityLevel(totalScore);

  // Fiabilité du score (% de données disponibles)
  const availableFields = [
    vitals?.hr != null, vitals?.spo2 != null, vitals?.temp != null,
    vitals?.rr != null, vitals?.bp != null,
    chiefComplaint?.length > 0,
    gcs != null, age > 0
  ];
  const dataCompleteness = Math.round(
    (availableFields.filter(Boolean).length / availableFields.length) * 100
  );

  return {
    /** Score total 0–100 */
    score: totalScore,
    /** Niveau de priorité : CRITIQUE | URGENT | SEMI-URGENT | NON-URGENT */
    priorityLevel: priorityLevel.label,
    /** Config couleur/rank du niveau */
    priorityConfig: priorityLevel,
    /** Décomposition du score par composante */
    breakdown,
    /** Détails composantes */
    details: {
      vitals: vitalsResult.details,
      symptoms: {
        matched: symptomsResult.matchedKeywords,
        score: symptomsResult.score
      },
      history: {
        riskFactors: historyResult.riskFactors,
        score: historyResult.score
      },
      consciousness: {
        level: consciousnessResult.level,
        gcs,
        score: consciousnessResult.score
      }
    },
    /** % de données disponibles pour ce score */
    dataCompleteness,
    /** true si le score est estimé avec données partielles */
    isPartialScore: dataCompleteness < 100,
    /** Timestamp du calcul */
    calculatedAt: new Date().toISOString(),
  };
}

// ─── Utilitaires ─────────────────────────────────────────────────────────────
/**
 * Détermine le niveau de priorité à partir du score 0–100
 */
export function getPriorityLevel(score) {
  for (const [key, level] of Object.entries(PRIORITY_LEVELS)) {
    if (score >= level.min && score <= level.max) {
      return { ...level, key };
    }
  }
  return { ...PRIORITY_LEVELS['NON-URGENT'], key: 'NON-URGENT' };
}

/**
 * Trie une liste de patients par score décroissant (critique en premier)
 * @param {Array} patients — tableau de patients avec { priorityScore, priorityLevel }
 * @returns {Array} — patients triés
 */
export function sortPatientsByPriority(patients = []) {
  return [...patients].sort((a, b) => {
    const scoreA = a.priorityScore ?? 0;
    const scoreB = b.priorityScore ?? 0;
    return scoreB - scoreA;
  });
}

/**
 * Calcule le delta de score entre deux points (tendance)
 * @param {number} current — score actuel
 * @param {number} previous — score précédent
 * @returns {{ delta: number, trend: 'up'|'down'|'stable', icon: string }}
 */
export function getScoreTrend(current, previous) {
  const delta = current - previous;
  if (Math.abs(delta) < 3) return { delta, trend: 'stable', icon: '→' };
  if (delta > 0)            return { delta, trend: 'up',     icon: '↑' };
  return                           { delta, trend: 'down',   icon: '↓' };
}

/**
 * Évalue si un patient nécessite une alerte immédiate
 * @param {Object} vitals
 * @returns {{ needsAlert: boolean, reason: string|null }}
 */
export function checkCriticalVitals(vitals = {}) {
  const { hr, spo2, temp, rr, bp } = vitals;

  if (spo2 != null && spo2 < 88)
    return { needsAlert: true, reason: `SpO2 critique : ${spo2}%` };
  if (hr != null && (hr > 130 || hr < 40))
    return { needsAlert: true, reason: `FC critique : ${hr} bpm` };
  if (rr != null && (rr > 30 || rr < 8))
    return { needsAlert: true, reason: `FR critique : ${rr}/min` };
  if (temp != null && (temp >= 40 || temp < 35))
    return { needsAlert: true, reason: `Température critique : ${temp}°C` };
  if (bp != null) {
    const sys = parseInt(bp.split('/')[0]);
    if (!isNaN(sys) && (sys > 190 || sys < 80))
      return { needsAlert: true, reason: `TA critique : ${bp} mmHg` };
  }

  return { needsAlert: false, reason: null };
}

export default {
  calculatePriorityScore,
  scoreVitals,
  scoreSymptoms,
  scoreHistory,
  scoreConsciousness,
  getPriorityLevel,
  sortPatientsByPriority,
  getScoreTrend,
  checkCriticalVitals,
  PRIORITY_LEVELS,
  WEIGHTS,
};
