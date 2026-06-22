import pcosKnowledge from '../../data/knowledge/pcos.knowledge.js';
import thyroidKnowledge from '../../data/knowledge/thyroid.knowledge.js';
import reproductiveKnowledge from '../../data/knowledge/reproductive.knowledge.js';
import logger from '../../utils/logger.js';

// Combine all pre-defined knowledge datasets into memory
export const allKnowledgeChunks = [
  ...pcosKnowledge,
  ...thyroidKnowledge,
  ...reproductiveKnowledge
];

/**
 * Tokenize, clean, and lowercase terms from text.
 */
function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove punctuation except hyphens
    .split(/\s+/)
    .filter((word) => word.length > 2); // Filter short words
}

/**
 * Compute Term Frequency (TF) of tokens.
 */
function getTF(tokens) {
  const tf = {};
  if (tokens.length === 0) return tf;

  tokens.forEach((token) => {
    tf[token] = (tf[token] || 0) + 1;
  });

  const total = tokens.length;
  Object.keys(tf).forEach((term) => {
    tf[term] = tf[term] / total;
  });

  return tf;
}

// Tokenize all documents on startup
const docTokens = allKnowledgeChunks.map((chunk) =>
  tokenize(`${chunk.topic} ${chunk.chunkText}`)
);
const totalDocs = docTokens.length;

// Compute Document Frequency (DF) and Inverse Document Frequency (IDF)
const idf = {};
const allTerms = new Set();
docTokens.forEach((tokens) => {
  tokens.forEach((token) => allTerms.add(token));
});

allTerms.forEach((term) => {
  let docCount = 0;
  docTokens.forEach((tokens) => {
    if (tokens.includes(term)) {
      docCount++;
    }
  });
  // IDF with smoothing: log(1 + N/DF)
  idf[term] = Math.log(1 + totalDocs / docCount);
});

// Compute TF-IDF vectors for all documents
const docVectors = docTokens.map((tokens) => {
  const tf = getTF(tokens);
  const tfidf = {};
  Object.keys(tf).forEach((term) => {
    tfidf[term] = tf[term] * (idf[term] || 0);
  });
  return tfidf;
});

/**
 * Compute Cosine Similarity between two term-frequency vectors.
 */
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  const terms = new Set([...Object.keys(vecA), ...Object.keys(vecB)]);

  terms.forEach((term) => {
    const valA = vecA[term] || 0;
    const valB = vecB[term] || 0;
    dotProduct += valA * valB;
    normA += valA * valA;
    normB += valB * valB;
  });

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Perform cosine-similarity TF-IDF text search over the knowledge base chunks.
 * @param {string} query - User question.
 * @param {number} [topN=3] - Number of chunks to return.
 * @returns {Array<object>} Top matching knowledge base chunks.
 */
export const localKnowledgeSearch = (query, topN = 3) => {
  logger.info(`[localSearch] Cosine similarity search running for query: "${query}"`);
  
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) {
    return allKnowledgeChunks.slice(0, topN);
  }

  const queryTF = getTF(queryTokens);
  const queryVector = {};
  Object.keys(queryTF).forEach((term) => {
    queryVector[term] = queryTF[term] * (idf[term] || 0);
  });

  const matches = docVectors.map((docVec, index) => {
    const similarity = cosineSimilarity(queryVector, docVec);
    return {
      chunk: allKnowledgeChunks[index],
      similarity
    };
  });

  // Sort descending by similarity score
  matches.sort((a, b) => b.similarity - a.similarity);

  // Filter out zero-similarity results if possible, but return topN
  return matches.slice(0, topN).map((item) => item.chunk);
};

export default localKnowledgeSearch;
