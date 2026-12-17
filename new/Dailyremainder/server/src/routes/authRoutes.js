import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { registerSchema, loginSchema } from '../validators/authValidators.js';
import { validateBody } from '../utils/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', requireAuth, me);

export default router;
