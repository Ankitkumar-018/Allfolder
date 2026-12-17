import IntakeForm from '../models/IntakeForm.js';
import Appointment from '../models/Appointment.js';
import FollowUp from '../models/FollowUp.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { generateStructuredContent } from '../services/aiService.js';
import { buildIntakeSummaryPrompt } from '../prompts/intakeSummaryPrompt.js';
import { buildMissingFieldsPrompt } from '../prompts/missingFieldsPrompt.js';
import { buildFollowUpPrompt } from '../prompts/followUpPrompt.js';
import { recordAudit } from '../services/auditService.js';

// Only clinic staff may trigger AI generation - patients never see raw prompts/output controls.
const assertStaff = (user) => {
  if (!['receptionist', 'doctor', 'admin'].includes(user.role)) {
    throw new ApiError(403, 'Only clinic staff can generate AI summaries');
  }
};

export const summarizeIntake = asyncHandler(async (req, res) => {
  assertStaff(req.user);
  const { intakeFormId } = req.body;
  if (!intakeFormId) throw new ApiError(400, 'intakeFormId is required');

  const intake = await IntakeForm.findById(intakeFormId);
  if (!intake) throw new ApiError(404, 'Intake form not found');

  const result = await generateStructuredContent(buildIntakeSummaryPrompt(intake));

  intake.aiSummary = {
    summary: result.summary || '',
    missingFields: result.missingFields || [],
    followUpQuestions: result.followUpQuestions || [],
    adminNotes: result.adminNotes || [],
    generatedAt: new Date(),
  };
  await intake.save();

  await recordAudit({
    userId: req.user._id,
    action: 'AI_SUMMARY_GENERATED',
    entity: 'IntakeForm',
    entityId: intake._id,
  });

  return new ApiResponse(200, intake.aiSummary, 'Summary generated').send(res);
});

export const detectMissingFields = asyncHandler(async (req, res) => {
  assertStaff(req.user);
  const { intakeFormId } = req.body;
  if (!intakeFormId) throw new ApiError(400, 'intakeFormId is required');

  const intake = await IntakeForm.findById(intakeFormId);
  if (!intake) throw new ApiError(404, 'Intake form not found');

  const result = await generateStructuredContent(buildMissingFieldsPrompt(intake));
  return new ApiResponse(200, result, 'Missing fields analyzed').send(res);
});

export const generateFollowUp = asyncHandler(async (req, res) => {
  assertStaff(req.user);
  const { appointmentId } = req.body;
  if (!appointmentId) throw new ApiError(400, 'appointmentId is required');

  const appointment = await Appointment.findById(appointmentId).populate({
    path: 'patient',
    populate: { path: 'userId', select: 'name' },
  });
  if (!appointment) throw new ApiError(404, 'Appointment not found');

  const result = await generateStructuredContent(
    buildFollowUpPrompt({
      patientName: appointment.patient.userId.name,
      appointmentDate: appointment.appointmentDate.toDateString(),
      timeSlot: appointment.timeSlot,
      clinicName: 'our clinic',
    })
  );

  const followUp = await FollowUp.create({
    appointment: appointment._id,
    patient: appointment.patient._id,
    message: result.message || '',
  });

  await recordAudit({
    userId: req.user._id,
    action: 'AI_FOLLOWUP_DRAFTED',
    entity: 'FollowUp',
    entityId: followUp._id,
  });

  return new ApiResponse(201, followUp, 'Follow-up reminder drafted').send(res);
});
