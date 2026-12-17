import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { recordWhatWentWrongSchema } from '../validators/reviewValidators.js';
import * as reviewController from '../controllers/reviewController.js';

const router = Router();
router.use(requireAuth);

router.get('/daily', reviewController.getDaily);
router.get('/daily/history', reviewController.listDaily);
router.patch('/daily/:id', validateBody(recordWhatWentWrongSchema), reviewController.patchDaily);

router.get('/weekly', reviewController.getWeekly);
router.get('/weekly/history', reviewController.listWeekly);

router.get('/monthly', reviewController.getMonthly);
router.get('/monthly/history', reviewController.listMonthly);

export default router;
