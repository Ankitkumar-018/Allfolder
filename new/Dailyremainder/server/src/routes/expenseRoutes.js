import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../utils/validate.js';
import {
  createExpenseSchema, updateExpenseSchema, bulkExpenseSchema, parseExpenseTextSchema,
} from '../validators/expenseValidators.js';
import * as expenseController from '../controllers/expenseController.js';

const router = Router();
router.use(requireAuth);

router.get('/', expenseController.list);
router.get('/summary', expenseController.summary);
router.post('/', validateBody(createExpenseSchema), expenseController.create);
router.post('/bulk', validateBody(bulkExpenseSchema), expenseController.bulkCreate);
router.post('/parse', validateBody(parseExpenseTextSchema), expenseController.parse);
router.patch('/:id', validateBody(updateExpenseSchema), expenseController.update);
router.delete('/:id', expenseController.remove);

export default router;
