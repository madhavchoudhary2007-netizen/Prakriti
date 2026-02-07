// Entity extraction: plant names, ailments, and bioelectric terms
import { tokenize } from './tokenizer.js';
import { getDb } from '../db/connection.js';

// Common ailment aliases
const AILMENT_ALIASES = {
  'cold': ['cold', 'common cold', 'colds', 'runny nose'],
  'cough': ['cough', 'coughing', 'dry cough', 'wet cough'],
  'fever': ['fever', 'high temperature', 'pyrexia', 'febrile'],
  'headache': ['headache', 'head pain', 'migraine', 'head ache'],
  'stomach pain': ['stomach pain', 'stomachache', 'abdominal pain', 'stomach ache', 'belly pain'],
  'digestion': ['digestion', 'indigestion', 'digestive', 'dyspepsia', 'bloating', 'gas'],
  'diabetes': ['diabetes', 'blood sugar', 'diabetic', 'sugar levels', 'hyperglycemia'],
  'anxiety': ['anxiety', 'anxious', 'worry', 'nervousness', 'nervous', 'panic'],
  'stress': ['stress', 'stressed', 'tension', 'mental stress', 'stressful'],
  'sleep': ['sleep', 'insomnia', 'sleeplessness', 'sleeping problems', 'cant sleep'],
  'inflammation': ['inflammation', 'swelling', 'inflamed', 'anti-inflammatory', 'inflammatory'],
  'skin': ['skin', 'skin problems', 'dermatitis', 'eczema', 'acne', 'skin irritation', 'rash', 'skin infection'],
  'wound': ['wound', 'wounds', 'wound healing', 'cuts', 'injury', 'bruise'],
  'joint pain': ['joint pain', 'arthritis', 'rheumatism', 'joint inflammation', 'joints'],
  'hair': ['hair', 'hair fall', 'hair loss', 'baldness', 'alopecia', 'hair growth'],
  'immunity': ['immunity', 'immune', 'immune system', 'immunomodulatory', 'immune boost'],
  'blood pressure': ['blood pressure', 'hypertension', 'bp', 'high blood pressure'],
  'liver': ['liver', 'hepatic', 'liver health', 'hepatoprotective', 'jaundice'],
  'respiratory': ['respiratory', 'breathing', 'asthma', 'bronchitis', 'lungs', 'respiratory problems'],
  'heart': ['heart', 'cardiac', 'cardiovascular', 'heart health', 'cardiotonic'],
  'infection': ['infection', 'bacterial', 'antimicrobial', 'antiseptic', 'antibacterial'],
  'depression': ['depression', 'depressed', 'mood', 'sadness', 'low mood'],
  'pain': ['pain', 'ache', 'analgesic', 'painkiller', 'pain relief'],
  'eye': ['eye', 'eyes', 'vision', 'eyesight', 'eye problems', 'conjunctivitis'],
  'kidney': ['kidney', 'renal', 'urinary', 'kidney stones', 'diuretic'],
  'diarrhea': ['diarrhea', 'diarrhoea', 'loose motions', 'loose stools'],
  'constipation': ['constipation', 'constipated', 'bowel movement'],
  'memory': ['memory', 'cognition', 'cognitive', 'brain function', 'mental clarity', 'focus', 'concentration'],
  'cancer': ['cancer', 'tumor', 'anticancer', 'antitumor', 'carcinogenic'],
  'malaria': ['malaria', 'antimalarial', 'plasmodium'],
  'sore throat': ['sore throat', 'throat pain', 'pharyngitis', 'throat infection'],
};

const NERVINE_TERMS = {
  'nervine tonic': ['nervine tonic', 'nerve tonic', 'brain tonic', 'neural tonic', 'nootropic'],
  'nervine relaxant': ['nervine relaxant', 'nerve relaxant', 'calming', 'sedative', 'anxiolytic', 'tranquilizer'],
  'nervine stimulant': ['nervine stimulant', 'nerve stimulant', 'stimulating', 'energizing'],
  'adaptogen': ['adaptogen', 'adaptogenic', 'stress adaptation'],
  'GABAergic': ['gabaergic', 'gaba', 'gamma-aminobutyric'],
  'serotonergic': ['serotonergic', 'serotonin', '5-ht'],
  'dopaminergic': ['dopaminergic', 'dopamine'],
  'cholinergic': ['cholinergic', 'acetylcholine'],
};

// Fuzzy string matching using Levenshtein distance
function levenshtein(a, b) {
  const matrix = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function fuzzyMatch(input, target, threshold = 0.75) {
  const inputLower = input.toLowerCase();
  const targetLower = target.toLowerCase();

  // Exact match
  if (inputLower === targetLower) return 1.0;

  // Substring match
  if (targetLower.includes(inputLower) || inputLower.includes(targetLower)) return 0.9;

  // Levenshtein-based similarity
  const maxLen = Math.max(inputLower.length, targetLower.length);
  const distance = levenshtein(inputLower, targetLower);
  const similarity = 1 - distance / maxLen;

  return similarity >= threshold ? similarity : 0;
}

export class EntityExtractor {
  constructor() {
    this.plantNames = [];
    this.initialized = false;
  }

  initialize() {
    const db = getDb();
    const plants = db.prepare(`
      SELECT id, common_name, scientific_name, hindi_name, sanskrit_name, regional_names
      FROM plants
    `).all();

    this.plantNames = plants.map(p => ({
      id: p.id,
      names: [
        p.common_name,
        p.scientific_name,
        p.hindi_name,
        p.sanskrit_name,
        ...Object.values(JSON.parse(p.regional_names || '{}')),
      ].filter(Boolean).map(n => n.toLowerCase()),
      primary: p.common_name,
    }));

    this.initialized = true;
  }

  // Extract plant name entities from text
  extractPlants(text) {
    if (!this.initialized) this.initialize();

    const textLower = text.toLowerCase();
    const matches = [];

    for (const plant of this.plantNames) {
      let bestScore = 0;
      for (const name of plant.names) {
        // Check if the name appears as a substring in the text
        if (textLower.includes(name.toLowerCase())) {
          bestScore = Math.max(bestScore, 1.0);
          continue;
        }
        // Fuzzy match each word/phrase in the text against the name
        const words = textLower.split(/\s+/);
        for (let i = 0; i < words.length; i++) {
          // Single word match
          const score = fuzzyMatch(words[i], name.split(/\s+/)[0]);
          bestScore = Math.max(bestScore, score);

          // Two-word phrase match
          if (i < words.length - 1) {
            const phrase = words[i] + ' ' + words[i + 1];
            const phraseScore = fuzzyMatch(phrase, name);
            bestScore = Math.max(bestScore, phraseScore);
          }
        }
      }

      if (bestScore > 0.75) {
        matches.push({ ...plant, score: bestScore });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 3); // Top 3 matches
  }

  // Extract ailment entities from text
  extractAilments(text) {
    const textLower = text.toLowerCase();
    const matches = [];

    for (const [ailment, aliases] of Object.entries(AILMENT_ALIASES)) {
      for (const alias of aliases) {
        if (textLower.includes(alias)) {
          matches.push({ ailment, matchedTerm: alias });
          break;
        }
      }
    }

    return matches;
  }

  // Extract nervine/bioelectric terms from text
  extractNervineTerms(text) {
    const textLower = text.toLowerCase();
    const matches = [];

    for (const [term, aliases] of Object.entries(NERVINE_TERMS)) {
      for (const alias of aliases) {
        if (textLower.includes(alias)) {
          matches.push({ term, matchedTerm: alias });
          break;
        }
      }
    }

    return matches;
  }
}
