import { Router } from 'express';
import { getSchedule, updateSchedule } from '../controllers/scheduleController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = Router();

router.get('/', getSchedule); // public-readable: patients need this to pick a slot
router.put('/', protect, authorize('admin'), updateSchedule);

export default router;
