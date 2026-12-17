const { body, validationResult } = require('express-validator');

const habitRules = [
  body('title').trim().notEmpty().withMessage('Habit title is required').isLength({ max: 100 }).withMessage('Title max 100 chars'),
  body('category')
    .optional()
    .isIn(['health', 'fitness', 'learning', 'productivity', 'mindfulness', 'social', 'other'])
    .withMessage('Invalid category'),
  body('frequency').optional().isIn(['daily', 'weekly']).withMessage('Frequency must be daily or weekly'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description max 500 chars'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: errors.array().map((e) => e.msg),
    });
  }
  next();
};

module.exports = { habitRules, validate };
