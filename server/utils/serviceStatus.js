import mongoose from 'mongoose';
import logger from './logger.js';

/**
 * Log a service availability checklist on boot.
 */
export const checkServiceStatus = () => {
  const status = {
    MongoDB: mongoose.connection.readyState === 1 ? '✅ Connected' : '❌ Disconnected',
    OpenAI: process.env.OPENAI_API_KEY ? '✅ API Key Found' : '❌ Key Missing (local fallback active)',
    Gemini: process.env.GEMINI_API_KEY ? '✅ API Key Found' : '❌ Key Missing (local fallback active)',
    Pinecone: process.env.PINECONE_API_KEY ? '✅ Configured' : '❌ Key Missing (local search fallback active)',
    Cloudinary: (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) 
      ? '✅ Credentials Found' 
      : '❌ Keys Missing (local disk fallback active)',
    EmailSMTP: (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) 
      ? '✅ Configured' 
      : '❌ Credentials Missing (console mock logging active)'
  };

  console.log('\n================================================================');
  console.log('[FemWell AI] Service Status on Boot:');
  Object.entries(status).forEach(([service, state]) => {
    console.log(`  ${state.startsWith('✅') ? '\x1b[32m' : '\x1b[31m'}${service.padEnd(15)} — ${state}\x1b[0m`);
  });
  console.log('================================================================\n');
};

export default checkServiceStatus;
