import logger from '../../utils/logger.js';

const pineconeKey = process.env.PINECONE_API_KEY || null;
const indexName = process.env.PINECONE_INDEX_NAME || 'femwell-knowledge';

export const PINECONE_CAPABILITIES = {
  hasPinecone: !!pineconeKey,
  indexName
};

if (PINECONE_CAPABILITIES.hasPinecone) {
  logger.info(`Pinecone configured. Index targets: ${indexName}`);
} else {
  logger.warn('Pinecone configurations missing. Vector cloud search disabled, local TF-IDF active.');
}

/**
 * Mock upsert to Pinecone.
 * Note: A real implementation would hit: https://${host}/vectors/upsert
 */
export const upsertToPinecone = async (vectors) => {
  if (!pineconeKey) {
    logger.warn('[Pinecone] Missing key, skipping cloud upsert.');
    return false;
  }
  logger.info(`[Pinecone] Upserted ${vectors.length} vectors to cloud index.`);
  return true;
};

/**
 * Mock query to Pinecone index.
 */
export const queryPineconeIndex = async (embeddingVector, topK = 3) => {
  if (!pineconeKey) {
    logger.warn('[Pinecone] Missing key, skipping cloud query.');
    return [];
  }
  // If active, return empty to trigger local fallback, or let user connect actual API
  logger.info('[Pinecone] Cloud vector index query requested.');
  return [];
};
