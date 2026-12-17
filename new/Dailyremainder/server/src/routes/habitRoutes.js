import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { createHabitSchema, updateHabitSchema, logHabitSchema } from '../validators/habitValidators.js';
import * as habitController from '../controllers/habitController.js';

const router = Router();
router.use(requireAuth);

router.get('/', habitController.list);
router.post('/', validateBody(createHabitSchema), habitController.create);
router.patch('/:id', validateBody(updateHabitSchema), habitController.update);
router.delete('/:id', habitController.remove);
router.post('/:id/log', validateBody(logHabitSchema), habitController.log);
router.get('/:id/consistency', habitController.consistency);

export default router;
