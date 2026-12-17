import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { updateProfileSchema } from '../validators/userValidators.js';
import { validateBody } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/me', getProfile);
router.patch('/me', validateBody(updateProfileSchema), updateProfile);

export default router;
