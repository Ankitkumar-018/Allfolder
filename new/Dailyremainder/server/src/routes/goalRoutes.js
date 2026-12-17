import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { createGoalSchema, updateGoalSchema } from '../validators/goalValidators.js';
import * as goalController from '../controllers/goalController.js';

const router = Router();
router.use(requireAuth);

router.get('/', goalController.list);
router.post('/', validateBody(createGoalSchema), goalController.create);
router.patch('/:id', validateBody(updateGoalSchema), goalController.update);
router.delete('/:id', goalController.remove);

export default router;
