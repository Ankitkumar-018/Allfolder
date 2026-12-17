import { Router } from 'express';
import { createIntake, getIntakeByAppointment, updateIntake } from '../controllers/intakeController.js';
import { createIntakeValidator, updateIntakeValidator } from '../validators/intakeValidators.js';
import { validate } from '../validators/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createIntakeValidator, validate, createIntake);
router.get('/:appointmentId', getIntakeByAppointment);
router.put('/:id', updateIntakeValidator, validate, updateIntake);

export default router;
