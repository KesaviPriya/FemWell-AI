import { body } from 'express-validator';

export const submitAssessmentValidator = [
  body('conditionType')
    .notEmpty()
    .withMessage('Condition type is required.')
    .isIn([
      'PCOS',
      'PCOD',
      'HYPOTHYROIDISM',
      'HYPERTHYROIDISM',
      'UTERINE_FIBROIDS',
      'ENDOMETRIOSIS',
      'ENDOMETRIAL_CANCER'
    ])
    .withMessage('Invalid condition type specified.'),
  body('answers')
    .isArray({ min: 1 })
    .withMessage('Answers must be a non-empty array.'),
  body('answers.*.questionId')
    .notEmpty()
    .withMessage('Each answer must reference a valid question ID.'),
  body('answers.*.answer')
    .notEmpty()
    .withMessage('Each question must have an associated answer value.')
];
