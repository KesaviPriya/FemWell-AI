import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Generate 1536-dimension float vector embeddings for text using OpenAI.
 * Falls back to mock vectors if OpenAI is unavailable.
 * @param {string} text - Input text.
 * @returns {Promise<Array<number>>} Embedding array.
 */
export const getEmbedding = async (text) => {
  if (!AI_CONFIG.openaiKey) {
    logger.warn('[Embeddings] OpenAI API key absent. Generating mock 1536-dimension vector.');
    return Array.from({ length: 1536 }, () => Math.random() - 0.5);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_CONFIG.openaiKey}`
      },
      body: JSON.stringify({
        input: text,
        model: AI_CONFIG.embeddingModel
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI Embeddings API error: ${errorText}`);
    }

    const result = await response.json();
    return result.data[0].embedding;
  } catch (error) {
    logger.error('[Embeddings] Error generating text embeddings:', error.message);
    // Graceful fallback to randomized vector of size 1536
    return Array.from({ length: 1536 }, () => Math.random() - 0.5);
  }
};

export default getEmbedding;
