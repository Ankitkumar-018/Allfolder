import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { recordAudit } from '../services/auditService.js';

const STAFF_ROLES = ['receptionist', 'doctor', 'admin'];

const getOwnPatientId = async (userId) => {
  const patient = await Patient.findOne({ userId });
  if (!patient) throw new ApiError(404, 'Patient profile not found for this account');
  return patient._id;
};

export const createAppointment = asyncHandler(async (req, res) => {
  const { appointmentDate, timeSlot, reasonForVisit, doctor } = req.body;

  const patientId =
    req.user.role === 'patient' ? await getOwnPatientId(req.user._id) : req.body.patient;
  if (!patientId) throw new ApiError(400, 'A patient must be specified');

  // Prevent double-booking the exact same slot.
  const conflict = await Appointment.findOne({
    appointmentDate,
    timeSlot,
    status: { $in: ['pending', 'approved'] },
    ...(doctor ? { doctor } : {}),
  });
  if (conflict) throw new ApiError(409, 'This time slot is already booked');

  const appointment = await Appointment.create({
    patient: patientId,
    doctor: doctor || null,
    appointmentDate,
    timeSlot,
    reasonForVisit,
    createdBy: req.user._id,
  });

  await recordAudit({
    userId: req.user._id,
    action: 'APPOINTMENT_CREATED',
    entity: 'Appointment',
    entityId: appointment._id,
  });

  await Notification.create({
    user: req.user._id,
    type: 'appointment',
    title: 'Appointment requested',
    message: `Your appointment on ${new Date(appointmentDate).toDateString()} at ${timeSlot} is pending approval.`,
  });

  return new ApiResponse(201, appointment, 'Appointment booked successfully').send(res);
});

export const getAppointments = asyncHandler(async (req, res) => {
  const { status, date, search, page = 1, limit = 10 } = req.query;
  const filter = {};

  if (req.user.role === 'patient') {
    filter.patient = await getOwnPatientId(req.user._id);
  } else if (req.user.role === 'doctor') {
    filter.doctor = req.user._id;
  }

  if (status) filter.status = status;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.appointmentDate = { $gte: start, $lte: end };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  let query = Appointment.find(filter)
    .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
    .populate('doctor', 'name email')
    .sort({ appointmentDate: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  let [appointments, total] = await Promise.all([query, Appointment.countDocuments(filter)]);

  if (search && STAFF_ROLES.includes(req.user.role)) {
    const term = search.toLowerCase();
    appointments = appointments.filter((a) =>
      a.patient?.userId?.name?.toLowerCase().includes(term)
    );
  }

  return new ApiResponse(200, {
    appointments,
    pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
  }).send(res);
});

export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'userId', select: 'name email phone' } })
    .populate('doctor', 'name email')
    .populate('intakeForm');

  if (!appointment) throw new ApiError(404, 'Appointment not found');

  if (req.user.role === 'patient') {
    const ownPatientId = await getOwnPatientId(req.user._id);
    if (String(appointment.patient._id) !== String(ownPatientId)) {
      throw new ApiError(403, 'You do not have access to this appointment');
    }
  }

  return new ApiResponse(200, appointment).send(res);
});

export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  if (req.user.role === 'patient') {
    const ownPatientId = await getOwnPatientId(req.user._id);
    if (String(appointment.patient) !== String(ownPatientId)) {
      throw new ApiError(403, 'You do not have access to this appointment');
    }
    if (!['pending', 'approved'].includes(appointment.status)) {
      throw new ApiError(400, 'This appointment can no longer be modified');
    }
  }

  const { appointmentDate, timeSlot, notes, doctor } = req.body;
  const wasRescheduled = appointmentDate || timeSlot;

  if (appointmentDate) appointment.appointmentDate = appointmentDate;
  if (timeSlot) appointment.timeSlot = timeSlot;
  if (notes !== undefined) appointment.notes = notes;
  if (doctor && STAFF_ROLES.includes(req.user.role)) appointment.doctor = doctor;
  if (wasRescheduled) appointment.status = 'rescheduled';

  await appointment.save();

  await recordAudit({
    userId: req.user._id,
    action: 'APPOINTMENT_UPDATED',
    entity: 'Appointment',
    entityId: appointment._id,
  });

  return new ApiResponse(200, appointment, 'Appointment updated successfully').send(res);
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  if (!STAFF_ROLES.includes(req.user.role)) {
    throw new ApiError(403, 'Only clinic staff can change appointment status');
  }

  const appointment = await Appointment.findById(req.params.id).populate({
    path: 'patient',
    populate: { path: 'userId' },
  });
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  appointment.status = req.body.status;
  await appointment.save();

  await Notification.create({
    user: appointment.patient.userId._id,
    type: 'appointment',
    title: `Appointment ${req.body.status}`,
    message: `Your appointment on ${appointment.appointmentDate.toDateString()} at ${appointment.timeSlot} was ${req.body.status}.`,
  });

  await recordAudit({
    userId: req.user._id,
    action: `APPOINTMENT_${req.body.status.toUpperCase()}`,
    entity: 'Appointment',
    entityId: appointment._id,
  });

  return new ApiResponse(200, appointment, `Appointment marked as ${req.body.status}`).send(res);
});

export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  if (req.user.role === 'patient') {
    const ownPatientId = await getOwnPatientId(req.user._id);
    if (String(appointment.patient) !== String(ownPatientId)) {
      throw new ApiError(403, 'You do not have access to this appointment');
    }
  }

  appointment.status = 'cancelled';
  await appointment.save();

  await recordAudit({
    userId: req.user._id,
    action: 'APPOINTMENT_CANCELLED',
    entity: 'Appointment',
    entityId: appointment._id,
  });

  return new ApiResponse(200, appointment, 'Appointment cancelled').send(res);
});
