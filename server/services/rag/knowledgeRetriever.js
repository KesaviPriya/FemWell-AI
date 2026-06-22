import { localKnowledgeSearch } from './localSearch.js';
import { queryPineconeIndex } from './pineconeService.js';
import { getEmbedding } from './embeddings.js';
import { AI_CONFIG } from '../../config/openai.js';
import logger from '../../utils/logger.js';

/**
 * Retrieve and synthesize an answer grounded in the medical knowledge base.
 * @param {string} query - User question.
 * @returns {Promise<object>} Synthesized answer and source references.
 */
export const retrieveAnswer = async (query) => {
  try {
    let contextChunks = [];

    // 1. Attempt Pinecone Search if enabled
    const hasPinecone = !!process.env.PINECONE_API_KEY;
    if (hasPinecone) {
      try {
        const queryVector = await getEmbedding(query);
        const pineconeMatches = await queryPineconeIndex(queryVector, 3);
        if (pineconeMatches && pineconeMatches.length > 0) {
          contextChunks = pineconeMatches;
        }
      } catch (err) {
        logger.error('[RAG] Pinecone query failed, falling back to local TF-IDF:', err.message);
      }
    }

    // 2. Local TF-IDF Fallback
    if (contextChunks.length === 0) {
      contextChunks = localKnowledgeSearch(query, 3);
    }

    // Compile context text
    const contextText = contextChunks
      .map(
        (c) =>
          `[Condition: ${c.conditionType}, Topic: ${c.topic}] ${c.chunkText} (Source: ${c.source})`
      )
      .join('\n\n');

    const systemPrompt = `You are a medical knowledge assistant for FemWell AI. Answer the user's question accurately using ONLY the context provided below.
If the context does not contain relevant information, synthesize a helpful answer based on general medical guidelines but clearly flag that it is outside the immediate context.
Provide citations for the sources listed in the context.

CRITICAL DISCLAIMER REQUIREMENT: You must include the following disclaimer at the end of your response:
"FemWell AI is a preventive health screening and educational tool. It does not provide medical diagnoses. Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment."

Context:
${contextText}`;

    // 3. Attempt OpenAI Synthesis
    if (AI_CONFIG.openaiKey) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${AI_CONFIG.openaiKey}`
          },
          body: JSON.stringify({
            model: AI_CONFIG.openaiModel,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: query }
            ],
            temperature: 0.3
          })
        });

        if (response.ok) {
          const json = await response.json();
          return {
            answer: json.choices[0].message.content,
            sources: contextChunks.map((c) => ({ topic: c.topic, source: c.source }))
          };
        }
        logger.error('[RAG] OpenAI Chat completion failed. Status:', response.status);
      } catch (err) {
        logger.error('[RAG] OpenAI fetch error:', err.message);
      }
    }

    // 4. Attempt Gemini Fallback Synthesis
    if (AI_CONFIG.geminiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${AI_CONFIG.geminiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `${systemPrompt}\n\nUser Question: ${query}`
                    }
                  ]
                }
              ],
              generationConfig: {
                temperature: 0.3
              }
            })
          }
        );

        if (response.ok) {
          const json = await response.json();
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return {
              answer: text,
              sources: contextChunks.map((c) => ({ topic: c.topic, source: c.source }))
            };
          }
        }
        logger.error('[RAG] Gemini completion failed. Status:', response.status);
      } catch (err) {
        logger.error('[RAG] Gemini query error:', err.message);
      }
    }

    // 5. Local Rule-Based Answer Fallback
    logger.warn('[RAG] Cloud AI API services unavailable. Using local text synthesis.');
    const topChunk = contextChunks[0] || {
      topic: 'Menstrual Health',
      chunkText: 'Regular menstruation is a sign of hormonal health. Changes in bleeding patterns can indicate changes in estrogen and progesterone.',
      source: 'Clinical Guidelines'
    };

    const localAnswer = `Based on our knowledge base regarding **${topChunk.topic}**:\n\n${topChunk.chunkText}\n\n*Reference: ${topChunk.source}*\n\n---\n*FemWell AI is a preventive health screening and educational tool. It does not provide medical diagnoses. Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment.*`;

    return {
      answer: localAnswer,
      sources: contextChunks.map((c) => ({ topic: c.topic, source: c.source }))
    };
  } catch (error) {
    logger.error('[RAG] Knowledge retrieval failed:', error.message);
    throw error;
  }
};

export default retrieveAnswer;
