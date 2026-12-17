import { Router } from 'express';
import { summarizeIntake, detectMissingFields, generateFollowUp } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(protect, aiLimiter);

router.post('/summarize', summarizeIntake);
router.post('/missing-fields', detectMissingFields);
router.post('/followup', generateFollowUp);

export default router;
