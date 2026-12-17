import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import { createInvestmentSchema, updateInvestmentSchema } from '../validators/investmentValidators.js';
import * as investmentController from '../controllers/investmentController.js';

const router = Router();
router.use(requireAuth);

router.get('/', investmentController.list);
router.post('/', validateBody(createInvestmentSchema), investmentController.create);
router.patch('/:id', validateBody(updateInvestmentSchema), investmentController.update);
router.delete('/:id', investmentController.remove);

export default router;
