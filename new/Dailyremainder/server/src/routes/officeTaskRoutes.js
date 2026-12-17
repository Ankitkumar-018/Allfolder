import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { createOfficeTaskSchema, updateOfficeTaskSchema } from '../validators/officeTaskValidators.js';
import * as officeTaskController from '../controllers/officeTaskController.js';

const router = Router();
router.use(requireAuth);

router.get('/', officeTaskController.list);
router.post('/', validateBody(createOfficeTaskSchema), officeTaskController.create);
router.patch('/:id', validateBody(updateOfficeTaskSchema), officeTaskController.update);
router.delete('/:id', officeTaskController.remove);

export default router;
