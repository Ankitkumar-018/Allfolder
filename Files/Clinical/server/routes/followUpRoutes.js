import { Router } from 'express';
import { listFollowUps, markFollowUpSent } from '../controllers/followUpController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roles.js';

const router = Router();

router.use(protect, authorize('receptionist', 'doctor', 'admin'));

router.get('/', listFollowUps);
router.patch('/:id/sent', markFollowUpSent);

export default router;
