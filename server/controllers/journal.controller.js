import HealthJournal from '../models/HealthJournal.js';
import { AI_CONFIG } from '../../server/config/openai.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Generate a short 1-sentence summary of the journal entry.
 */
const summarizeEntryLocal = (entry, mood, energyLevel) => {
  const words = entry.split(/\s+/).slice(0, 10).join(' ');
  return `User logged a day focused on: "${words}...". Mood: ${mood}/10, Energy: ${energyLevel}/10.`;
};

const summarizeEntryAI = async (entry) => {
  if (!AI_CONFIG.openaiKey) return null;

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
          {
            role: 'system',
            content: 'Summarize the following personal daily health journal entry in exactly one short, empathetic sentence.'
          },
          { role: 'user', content: entry }
        ],
        temperature: 0.4,
        max_tokens: 60
      })
    });

    if (response.ok) {
      const json = await response.json();
      return json.choices[0].message.content.trim();
    }
  } catch (err) {
    logger.error('[JournalService] OpenAI summary failed:', err.message);
  }
  return null;
};

/**
 * Create a new journal entry.
 */
export const createEntry = async (req, res, next) => {
  const { date, entry, tags, attachments, mood, energyLevel, sleepHours, waterIntake } = req.body;

  try {
    // Generate summary
    let summary = await summarizeEntryAI(entry);
    if (!summary) {
      summary = summarizeEntryLocal(entry, mood || 5, energyLevel || 5);
    }

    const newJournal = await HealthJournal.create({
      userId: req.user.id,
      date: date ? new Date(date) : new Date(),
      entry,
      tags: tags || ['general'],
      attachments: attachments || [],
      mood: mood || 5,
      energyLevel: energyLevel || 5,
      sleepHours: sleepHours || 0,
      waterIntake: waterIntake || 0,
      aiSummary: summary
    });

    res.status(201).json(successResponse('Journal entry logged successfully.', newJournal));
  } catch (err) {
    next(err);
  }
};

/**
 * Get all journal entries (paginated).
 */
export const getEntries = async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  try {
    const total = await HealthJournal.countDocuments({ userId: req.user.id });
    const entries = await HealthJournal.find({ userId: req.user.id })
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json(
      successResponse('Journal entries retrieved successfully.', entries, {
        page,
        limit,
        total
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get single journal entry.
 */
export const getEntryById = async (req, res, next) => {
  try {
    const entry = await HealthJournal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!entry) {
      return res.status(404).json(
        errorResponse('Journal entry not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Journal entry retrieved.', entry));
  } catch (err) {
    next(err);
  }
};

/**
 * Update journal entry.
 */
export const updateEntry = async (req, res, next) => {
  const { entry, tags, mood, energyLevel, sleepHours, waterIntake, attachments } = req.body;

  try {
    const journal = await HealthJournal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!journal) {
      return res.status(404).json(
        errorResponse('Journal entry not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    if (entry) journal.entry = entry;
    if (tags) journal.tags = tags;
    if (mood) journal.mood = mood;
    if (energyLevel) journal.energyLevel = energyLevel;
    if (sleepHours !== undefined) journal.sleepHours = sleepHours;
    if (waterIntake !== undefined) journal.waterIntake = waterIntake;
    if (attachments) journal.attachments = attachments;

    // Recalculate summary if text changed
    if (entry) {
      let summary = await summarizeEntryAI(entry);
      if (!summary) {
        summary = summarizeEntryLocal(entry, journal.mood, journal.energyLevel);
      }
      journal.aiSummary = summary;
    }

    await journal.save();
    res.status(200).json(successResponse('Journal entry updated successfully.', journal));
  } catch (err) {
    next(err);
  }
};

/**
 * Delete journal entry.
 */
export const deleteEntry = async (req, res, next) => {
  try {
    const entry = await HealthJournal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!entry) {
      return res.status(404).json(
        errorResponse('Journal entry not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Journal entry deleted.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Force trigger AI summary generation.
 */
export const triggerAISummary = async (req, res, next) => {
  try {
    const journal = await HealthJournal.findOne({ _id: req.params.id, userId: req.user.id });
    if (!journal) {
      return res.status(404).json(
        errorResponse('Journal entry not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const summary = await summarizeEntryAI(journal.entry);
    if (!summary) {
      return res.status(400).json(
        errorResponse('AI summary service currently unavailable.', ERROR_CODES.AI_SERVICE_UNAVAILABLE)
      );
    }

    journal.aiSummary = summary;
    await journal.save();

    res.status(200).json(successResponse('AI summary updated.', journal));
  } catch (err) {
    next(err);
  }
};
