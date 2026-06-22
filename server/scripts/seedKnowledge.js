import mongoose from 'mongoose';
import dotenv from 'dotenv';
import pcosKnowledge from '../data/knowledge/pcos.knowledge.js';
import thyroidKnowledge from '../data/knowledge/thyroid.knowledge.js';
import reproductiveKnowledge from '../data/knowledge/reproductive.knowledge.js';
import KnowledgeBase from '../models/KnowledgeBase.js';
import { getEmbedding } from '../services/rag/embeddings.js';
import { upsertToPinecone } from '../services/rag/pineconeService.js';
import logger from '../utils/logger.js';

dotenv.config();

const allChunks = [
  ...pcosKnowledge,
  ...thyroidKnowledge,
  ...reproductiveKnowledge
];

const seed = async () => {
  const resetMode = process.argv.includes('--reset');

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/femwell';
    await mongoose.connect(mongoUri);
    logger.info('Database connected successfully for seeding.');

    if (resetMode) {
      logger.info('Reset flag detected. Clearing existing KnowledgeBase documents...');
      await KnowledgeBase.deleteMany({});
      logger.info('KnowledgeBase collection cleared.');
    }

    logger.info(`Starting seeding sequence for ${allChunks.length} chunks...`);

    // 1. Seed to MongoDB
    for (let i = 0; i < allChunks.length; i++) {
      const chunk = allChunks[i];
      await KnowledgeBase.create(chunk);
      logger.info(`Seeding chunk ${i + 1}/${allChunks.length} — ${chunk.conditionType}: ${chunk.topic}`);
    }

    // 2. Seed to Pinecone if credentials exist
    const hasPinecone = process.env.PINECONE_API_KEY && process.env.OPENAI_API_KEY;
    if (hasPinecone) {
      logger.info('Pinecone credentials detected. Commencing cloud vector indexing...');
      const vectors = [];

      for (let i = 0; i < allChunks.length; i++) {
        const chunk = allChunks[i];
        const textToEmbed = `${chunk.topic} ${chunk.chunkText}`;
        const embedding = await getEmbedding(textToEmbed);

        vectors.push({
          id: `chunk-${chunk.conditionType}-${i}`,
          values: embedding,
          metadata: {
            conditionType: chunk.conditionType,
            topic: chunk.topic,
            chunkText: chunk.chunkText,
            source: chunk.source
          }
        });
      }

      await upsertToPinecone(vectors);
    } else {
      logger.warn('Pinecone or OpenAI environment keys missing. Pinecone cloud index seeding bypassed.');
    }

    logger.info(`✅ Knowledge base seeded: ${allChunks.length} chunks across conditions.`);
    process.exit(0);
  } catch (error) {
    logger.error('Knowledge base seeding failed:', error.message);
    process.exit(1);
  }
};

seed();
