import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { parseQuickUpdateSchema, confirmQuickUpdateSchema } from '../validators/quickUpdateValidators.js';
import * as quickUpdateController from '../controllers/quickUpdateController.js';

const router = Router();
router.use(requireAuth);

router.post('/parse', validateBody(parseQuickUpdateSchema), quickUpdateController.parse);
router.post('/confirm', validateBody(confirmQuickUpdateSchema), quickUpdateController.confirm);

export default router;
