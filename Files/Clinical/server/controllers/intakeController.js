import IntakeForm from '../models/IntakeForm.js';
import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { recordAudit } from '../services/auditService.js';

const assertAppointmentAccess = async (appointment, user) => {
  if (user.role !== 'patient') return;
  const patient = await Patient.findOne({ userId: user._id });
  if (!patient || String(appointment.patient) !== String(patient._id)) {
    throw new ApiError(403, 'You do not have access to this appointment');
  }
};

export const createIntake = asyncHandler(async (req, res) => {
  const { appointmentId, ...fields } = req.body;

  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw new ApiError(404, 'Appointment not found');
  await assertAppointmentAccess(appointment, req.user);

  const existing = await IntakeForm.findOne({ appointment: appointmentId });
  if (existing) throw new ApiError(409, 'An intake form already exists for this appointment');

  const intake = await IntakeForm.create({
    appointment: appointmentId,
    patient: appointment.patient,
    ...fields,
  });

  appointment.intakeForm = intake._id;
  await appointment.save();

  await recordAudit({
    userId: req.user._id,
    action: 'INTAKE_SUBMITTED',
    entity: 'IntakeForm',
    entityId: intake._id,
  });

  return new ApiResponse(201, intake, 'Intake form submitted successfully').send(res);
});

export const getIntakeByAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.appointmentId);
  if (!appointment) throw new ApiError(404, 'Appointment not found');
  await assertAppointmentAccess(appointment, req.user);

  const intake = await IntakeForm.findOne({ appointment: req.params.appointmentId });
  if (!intake) throw new ApiError(404, 'No intake form found for this appointment');

  return new ApiResponse(200, intake).send(res);
});

export const updateIntake = asyncHandler(async (req, res) => {
  const intake = await IntakeForm.findById(req.params.id);
  if (!intake) throw new ApiError(404, 'Intake form not found');

  const appointment = await Appointment.findById(intake.appointment);
  await assertAppointmentAccess(appointment, req.user);

  const editableFields = [
    'patientName',
    'age',
    'gender',
    'phone',
    'emergencyContact',
    'symptoms',
    'duration',
    'allergies',
    'currentMedication',
    'pastMedicalHistory',
    'additionalNotes',
  ];
  for (const key of editableFields) {
    if (req.body[key] !== undefined) intake[key] = req.body[key];
  }
  await intake.save();

  await recordAudit({
    userId: req.user._id,
    action: 'INTAKE_UPDATED',
    entity: 'IntakeForm',
    entityId: intake._id,
  });

  return new ApiResponse(200, intake, 'Intake form updated successfully').send(res);
});
