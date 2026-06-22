import logger from '../utils/logger.js';

export const AI_CONFIG = {
  openaiKey: process.env.OPENAI_API_KEY || null,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o',
  embeddingModel: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
  geminiKey: process.env.GEMINI_API_KEY || null
};

// Check if keys are active
export const AI_CAPABILITIES = {
  hasOpenAI: !!AI_CONFIG.openaiKey,
  hasGemini: !!AI_CONFIG.geminiKey,
  isCloudAI: !!(AI_CONFIG.openaiKey || AI_CONFIG.geminiKey)
};

if (AI_CAPABILITIES.hasOpenAI) {
  logger.info(`OpenAI API active. Primary engine configured: ${AI_CONFIG.openaiModel}`);
} else if (AI_CAPABILITIES.hasGemini) {
  logger.warn('OpenAI key missing. Using Google Gemini 1.5 Pro as primary cloud AI.');
} else {
  logger.warn('No cloud AI keys found. System will run assessments using the local rules-based engine.');
}

export default AI_CONFIG;
