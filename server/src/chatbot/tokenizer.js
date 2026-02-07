// Text preprocessing and tokenization utilities

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from',
  'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
  'between', 'out', 'off', 'over', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'both',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
  'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  'because', 'but', 'and', 'or', 'if', 'while', 'about', 'up', 'its',
  'it', 'this', 'that', 'these', 'those', 'i', 'me', 'my', 'we', 'our',
  'you', 'your', 'he', 'him', 'his', 'she', 'her', 'they', 'them', 'their',
  'am', 'also', 'any', 'much', 'many', 'get', 'got',
]);

// Simple stemmer (Porter-like suffix stripping)
const SUFFIX_RULES = [
  [/ational$/, 'ate'], [/tional$/, 'tion'], [/enci$/, 'ence'],
  [/anci$/, 'ance'], [/izer$/, 'ize'], [/alism$/, 'al'],
  [/iveness$/, 'ive'], [/fulness$/, 'ful'], [/ousness$/, 'ous'],
  [/aliti$/, 'al'], [/iviti$/, 'ive'], [/biliti$/, 'ble'],
  [/ies$/, 'y'], [/ive$/, ''], [/ize$/, ''],
  [/ing$/, ''], [/tion$/, 't'], [/ment$/, ''],
  [/ness$/, ''], [/able$/, ''], [/ible$/, ''],
  [/ally$/, ''], [/ful$/, ''], [/ous$/, ''],
  [/ly$/, ''], [/ed$/, ''], [/er$/, ''],
  [/es$/, ''], [/s$/, ''],
];

export function stem(word) {
  if (word.length <= 3) return word;
  let result = word;
  for (const [pattern, replacement] of SUFFIX_RULES) {
    if (pattern.test(result)) {
      const stemmed = result.replace(pattern, replacement);
      if (stemmed.length >= 2) {
        result = stemmed;
        break;
      }
    }
  }
  return result;
}

export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 0);
}

export function removeStopWords(tokens) {
  return tokens.filter(t => !STOP_WORDS.has(t));
}

export function preprocess(text) {
  const tokens = tokenize(text);
  const filtered = removeStopWords(tokens);
  return filtered.map(t => stem(t));
}

export function ngrams(tokens, n = 2) {
  const result = [...tokens];
  for (let i = 0; i <= tokens.length - n; i++) {
    result.push(tokens.slice(i, i + n).join('_'));
  }
  return result;
}
