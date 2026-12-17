import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as dashboardController from '../controllers/dashboardController.js';

const router = Router();
router.use(requireAuth);

router.get('/today', dashboardController.today);
router.get('/weekly', dashboardController.weekly);
router.get('/monthly', dashboardController.monthly);

export default router;
