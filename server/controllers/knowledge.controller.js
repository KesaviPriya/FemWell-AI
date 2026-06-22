import KnowledgeBase from '../models/KnowledgeBase.js';
import { retrieveAnswer } from '../services/rag/knowledgeRetriever.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

// Curated FAQs list
const KNOWLEDGE_FAQ = [
  {
    question: 'What is the primary difference between PCOD and PCOS?',
    answer: 'PCOD (Polycystic Ovarian Disease) is a milder, lifestyle-driven condition where ovaries release immature eggs, often manageable via diet and exercise. PCOS (Polycystic Ovary Syndrome) is a complex metabolic and endocrine disorder where ovaries produce excessive androgens, leading to chronic anovulation, fertility delays, and metabolic markers like insulin resistance.'
  },
  {
    question: 'How do thyroid hormones affect menstruation?',
    answer: 'Thyroid hormones (T3 and T4) interact directly with ovarian receptors. An underactive thyroid (hypothyroidism) can cause heavy or frequent periods (menorrhagia) and sluggish metabolism. An overactive thyroid (hyperthyroidism) can cause light, scanty, or absent cycles (amenorrhea).'
  },
  {
    question: 'What are the main warning signs of Endometriosis?',
    answer: 'Key symptoms of endometriosis include severe, debilitating menstrual pain (dysmenorrhea) that does not respond to standard OTC painkillers, chronic deep pelvic pain outside cycles, pain during sexual intercourse (dyspareunia), and cyclical urinary or bowel discomfort during bleeding phases.'
  }
];

// Condition Catalogue with prevalence rates
const CONDITIONS_CATALOGUE = [
  {
    key: 'PCOS',
    name: 'Polycystic Ovary Syndrome',
    prevalence: '1 in 5 Indian women',
    description: 'A hormonal disorder causing enlarged ovaries with small cysts on the outer edges, leading to menstrual irregularities and metabolic resistance.'
  },
  {
    key: 'PCOD',
    name: 'Polycystic Ovarian Disease',
    prevalence: '10–15% of reproductive-age women',
    description: 'A lifestyle-driven condition where ovaries release immature eggs due to minor hormonal changes, highly manageable through diet and fitness.'
  },
  {
    key: 'HYPOTHYROIDISM',
    name: 'Hypothyroidism',
    prevalence: '1 in 10 Indian women',
    description: 'An underactive thyroid gland which slows metabolism, triggering chronic fatigue, cold sensitivity, constipation, and weight gain.'
  },
  {
    key: 'HYPERTHYROIDISM',
    name: 'Hyperthyroidism',
    prevalence: '1.2% of the population',
    description: 'An overactive thyroid gland producing excess hormones, causing sudden weight loss, heart palpitations, anxiety, and heat intolerance.'
  },
  {
    key: 'UTERINE_FIBROIDS',
    name: 'Uterine Fibroids',
    prevalence: '20–40% of women in childbearing age',
    description: 'Benign (non-cancerous) muscle growths in the uterine walls that cause heavy bleeding, long cycles, and bladder/pelvic pressure.'
  },
  {
    key: 'ENDOMETRIOSIS',
    name: 'Endometriosis',
    prevalence: '10% of women globally',
    description: 'A painful condition where tissue similar to the lining of the uterus grows outside it, leading to chronic pain, cramps, and fertility delays.'
  },
  {
    key: 'ENDOMETRIAL_CANCER',
    name: 'Endometrial Cancer',
    prevalence: 'Mainly postmenopausal (ages 55+)',
    description: 'A malignancy in the inner lining of the uterus, characterized primarily by abnormal postmenopausal spotting or bleeding.'
  }
];

/**
 * List all conditions with metadata.
 */
export const getConditions = async (req, res, next) => {
  res.status(200).json(successResponse('Conditions list retrieved.', CONDITIONS_CATALOGUE));
};

/**
 * Get full educational details for one condition.
 */
export const getConditionByKey = async (req, res, next) => {
  const { condition } = req.params;
  const upper = condition.toUpperCase();

  try {
    const chunks = await KnowledgeBase.find({ conditionType: upper });
    const metadata = CONDITIONS_CATALOGUE.find((c) => c.key === upper);

    if (chunks.length === 0 && !metadata) {
      return res.status(404).json(
        errorResponse('Condition educational content not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    res.status(200).json(
      successResponse('Condition educational data retrieved.', {
        metadata,
        chunks
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * RAG-powered vector search query.
 */
export const searchKnowledge = async (req, res, next) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json(
      errorResponse('Query string is required for searching.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  try {
    const result = await retrieveAnswer(query);
    res.status(200).json(successResponse('Knowledge base search completed.', result));
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch curated FAQ list.
 */
export const getFaq = async (req, res, next) => {
  res.status(200).json(successResponse('Curated FAQs retrieved.', KNOWLEDGE_FAQ));
};
