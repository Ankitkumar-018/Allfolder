import { body, param } from 'express-validator';

export const createIntakeValidator = [
  body('appointmentId').isMongoId().withMessage('A valid appointment id is required'),
  body('patientName').trim().notEmpty().withMessage('Patient name is required'),
  body('age').isInt({ min: 0, max: 130 }).withMessage('A valid age is required'),
  body('gender')
    .isIn(['male', 'female', 'other', 'prefer_not_to_say'])
    .withMessage('A valid gender is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('symptoms').trim().notEmpty().withMessage('Symptoms are required').isLength({ max: 2000 }),
  body('duration').optional().trim(),
  body('emergencyContact').optional().trim(),
  body('allergies').optional().trim(),
  body('currentMedication').optional().trim(),
  body('pastMedicalHistory').optional().trim(),
  body('additionalNotes').optional().trim(),
];

export const updateIntakeValidator = [
  param('id').isMongoId().withMessage('Invalid intake form id'),
];
