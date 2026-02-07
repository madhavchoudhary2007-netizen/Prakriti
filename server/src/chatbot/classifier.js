// Intent classifier using TF-IDF + Naive Bayes approach
import { preprocess, ngrams } from './tokenizer.js';

export class IntentClassifier {
  constructor() {
    this.vocabulary = new Map(); // word -> index
    this.idf = new Map();       // word -> IDF score
    this.intentModels = {};     // intent -> { centroid, examples }
    this.trained = false;
  }

  // Build vocabulary and IDF from all training documents
  buildVocabulary(trainingData) {
    const docFreq = new Map();
    let totalDocs = 0;

    for (const { examples } of trainingData) {
      for (const example of examples) {
        totalDocs++;
        const tokens = new Set(ngrams(preprocess(example)));
        for (const token of tokens) {
          docFreq.set(token, (docFreq.get(token) || 0) + 1);
          if (!this.vocabulary.has(token)) {
            this.vocabulary.set(token, this.vocabulary.size);
          }
        }
      }
    }

    // Calculate IDF
    for (const [word, freq] of docFreq) {
      this.idf.set(word, Math.log((totalDocs + 1) / (freq + 1)) + 1);
    }
  }

  // Convert text to TF-IDF vector
  vectorize(text) {
    const tokens = ngrams(preprocess(text));
    const tf = new Map();
    for (const token of tokens) {
      tf.set(token, (tf.get(token) || 0) + 1);
    }

    const vector = new Float64Array(this.vocabulary.size);
    for (const [word, count] of tf) {
      const idx = this.vocabulary.get(word);
      if (idx !== undefined) {
        const idfScore = this.idf.get(word) || 1;
        vector[idx] = (count / tokens.length) * idfScore;
      }
    }

    return vector;
  }

  // Cosine similarity between two vectors
  cosineSimilarity(a, b) {
    let dot = 0, normA = 0, normB = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    return denom === 0 ? 0 : dot / denom;
  }

  // Train the classifier
  train(trainingData) {
    this.buildVocabulary(trainingData);

    for (const { intent, examples } of trainingData) {
      const vectors = examples.map(ex => this.vectorize(ex));

      // Calculate centroid (average vector) for each intent
      const centroid = new Float64Array(this.vocabulary.size);
      for (const vec of vectors) {
        for (let i = 0; i < vec.length; i++) {
          centroid[i] += vec[i];
        }
      }
      for (let i = 0; i < centroid.length; i++) {
        centroid[i] /= vectors.length;
      }

      this.intentModels[intent] = { centroid, vectors };
    }

    this.trained = true;
  }

  // Classify a user message
  classify(text) {
    if (!this.trained) throw new Error('Classifier not trained');

    const inputVector = this.vectorize(text);
    const scores = [];

    for (const [intent, model] of Object.entries(this.intentModels)) {
      // Score against centroid
      const centroidScore = this.cosineSimilarity(inputVector, model.centroid);

      // Also check best match among individual examples
      let bestExampleScore = 0;
      for (const vec of model.vectors) {
        const score = this.cosineSimilarity(inputVector, vec);
        if (score > bestExampleScore) bestExampleScore = score;
      }

      // Weighted combination: 40% centroid, 60% best example
      const combinedScore = 0.4 * centroidScore + 0.6 * bestExampleScore;
      scores.push({ intent, score: combinedScore });
    }

    scores.sort((a, b) => b.score - a.score);

    return {
      intent: scores[0].intent,
      confidence: scores[0].score,
      scores: scores.slice(0, 3),
    };
  }
}
