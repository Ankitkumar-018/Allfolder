import { Router } from 'express';
import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  updateAppointmentStatus,
  cancelAppointment,
} from '../controllers/appointmentController.js';
import {
  createAppointmentValidator,
  updateAppointmentValidator,
  updateStatusValidator,
} from '../validators/appointmentValidators.js';
import { validate } from '../validators/validate.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/', createAppointmentValidator, validate, createAppointment);
router.get('/', getAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id', updateAppointmentValidator, validate, updateAppointment);
router.patch('/:id/status', updateStatusValidator, validate, updateAppointmentStatus);
router.delete('/:id', cancelAppointment);

export default router;
