import ChatSession from '../models/ChatSession.js';
import ChatMessage from '../models/ChatMessage.js';
import User from '../models/User.js';
import Assessment from '../models/Assessment.js';
import SymptomLog from '../models/SymptomLog.js';
import { chatWithAssistant } from '../services/gemini.service.js';
import { localKnowledgeSearch } from '../services/rag/localSearch.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Fetch all chat sessions for the logged-in user.
 */
export const getSessions = async (req, res, next) => {
  try {
    const sessions = await ChatSession.find({ userId: req.user.id }).sort({ updatedAt: -1 });
    res.status(200).json(successResponse('Chat sessions retrieved.', sessions));
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new chat session.
 */
export const createSession = async (req, res, next) => {
  const { title } = req.body;

  try {
    const session = await ChatSession.create({
      userId: req.user.id,
      title: title || 'New Chat'
    });

    res.status(201).json(successResponse('Chat session created.', session));
  } catch (err) {
    next(err);
  }
};

/**
 * Get all messages for a specific session.
 */
export const getSessionMessages = async (req, res, next) => {
  const { sessionId } = req.params;

  try {
    const session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json(
        errorResponse('Chat session not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const messages = await ChatMessage.find({ sessionId }).sort({ createdAt: 1 });
    res.status(200).json(successResponse('Chat messages retrieved.', messages));
  } catch (err) {
    next(err);
  }
};

/**
 * Send a message to the chatbot.
 */
export const sendMessage = async (req, res, next) => {
  const { sessionId } = req.params;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json(
      errorResponse('Message content is required.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json(
        errorResponse('Chat session not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // 1. Save User Message
    const userMessage = await ChatMessage.create({
      sessionId,
      userId: req.user.id,
      role: 'user',
      content
    });

    // 2. Auto-generate session title if it is default 'New Chat'
    if (session.title === 'New Chat') {
      const truncatedTitle = content.length > 25 ? content.slice(0, 22) + '...' : content;
      session.title = truncatedTitle;
    }
    
    // Explicitly update updatedAt on the session
    session.updatedAt = new Date();
    await session.save();

    // 3. Compile User Context for Gemini
    const user = await User.findById(req.user.id);
    const recentAssessments = await Assessment.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(3);
    const symptomsLog = await SymptomLog.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(1);

    // 4. Query RAG local knowledge search for medical context grounding
    const matchingChunks = localKnowledgeSearch(content, 3);
    const contextText = matchingChunks
      .map(c => `[Condition: ${c.conditionType}, Topic: ${c.topic}] ${c.chunkText} (Source: ${c.source})`)
      .join('\n\n');

    const userContext = {
      age: user ? user.age : 'N/A',
      activeConditions: symptomsLog.length > 0 ? symptomsLog[0].symptoms.map(s => s.name) : [],
      recentAssessments: recentAssessments.map(a => ({
        conditionType: a.conditionType,
        riskLevel: a.riskLevel,
        riskScore: a.riskScore
      })),
      ragContext: contextText
    };

    // 5. Load recent history
    const historyMessages = await ChatMessage.find({ sessionId })
      .sort({ createdAt: 1 })
      .limit(10);
    const formattedHistory = historyMessages.map(m => ({
      role: m.role,
      content: m.content
    }));

    // 6. Call Gemini assistant service
    const aiResult = await chatWithAssistant(formattedHistory, content, userContext);

    // 7. Save Assistant Message
    const assistantMessage = await ChatMessage.create({
      sessionId,
      userId: req.user.id,
      role: 'assistant',
      content: aiResult.reply
    });

    res.status(201).json(
      successResponse('Message sent and response generated.', {
        userMessage,
        assistantMessage,
        suggestedFollowUps: aiResult.suggestedFollowUps || []
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a chat session and its messages.
 */
export const deleteSession = async (req, res, next) => {
  const { sessionId } = req.params;

  try {
    const session = await ChatSession.findOne({ _id: sessionId, userId: req.user.id });
    if (!session) {
      return res.status(404).json(
        errorResponse('Chat session not found or access denied.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    await ChatMessage.deleteMany({ sessionId });
    await ChatSession.findByIdAndDelete(sessionId);

    res.status(200).json(successResponse('Chat session and messages deleted.', { sessionId }));
  } catch (err) {
    next(err);
  }
};
