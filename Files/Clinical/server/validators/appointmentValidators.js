import { body, param } from 'express-validator';

export const createAppointmentValidator = [
  body('appointmentDate').isISO8601().withMessage('A valid appointment date is required'),
  body('timeSlot').trim().notEmpty().withMessage('A time slot is required'),
  body('reasonForVisit').optional().trim().isLength({ max: 500 }),
];

export const updateAppointmentValidator = [
  param('id').isMongoId().withMessage('Invalid appointment id'),
  body('appointmentDate').optional().isISO8601(),
  body('timeSlot').optional().trim().notEmpty(),
  body('notes').optional().trim().isLength({ max: 1000 }),
];

export const updateStatusValidator = [
  param('id').isMongoId().withMessage('Invalid appointment id'),
  body('status')
    .isIn(['pending', 'approved', 'rejected', 'cancelled', 'completed', 'rescheduled'])
    .withMessage('Invalid status'),
];
