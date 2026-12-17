import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { startPlanSchema, updateSessionSchema } from '../validators/learningValidators.js';
import * as learningController from '../controllers/learningController.js';

const router = Router();
router.use(requireAuth);

router.post('/plan', validateBody(startPlanSchema), learningController.startPlan);
router.get('/plan', learningController.getPlan);
router.get('/today', learningController.getToday);
router.get('/sessions', learningController.listSessions);
router.patch('/session/:id', validateBody(updateSessionSchema), learningController.updateSession);
router.get('/progress', learningController.getProgress);

export default router;
