import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().trim().optional(),
  role: z.enum(['patient', 'receptionist', 'doctor']).default('patient'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const appointmentSchema = z.object({
  appointmentDate: z.string().min(1, 'Please select a date'),
  timeSlot: z.string().min(1, 'Please select a time slot'),
  reasonForVisit: z.string().trim().max(500).optional(),
});

export const intakeFormSchema = z.object({
  patientName: z.string().trim().min(2, 'Patient name is required'),
  age: z.coerce.number().int().min(0).max(130),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']),
  phone: z.string().trim().min(5, 'A valid phone number is required'),
  emergencyContact: z.string().trim().optional(),
  symptoms: z.string().trim().min(3, 'Please describe the symptoms'),
  duration: z.string().trim().optional(),
  allergies: z.string().trim().optional(),
  currentMedication: z.string().trim().optional(),
  pastMedicalHistory: z.string().trim().optional(),
  additionalNotes: z.string().trim().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  phone: z.string().trim().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  address: z.string().trim().optional(),
  bloodGroup: z.string().optional(),
  pastMedicalHistory: z.string().trim().optional(),
});
