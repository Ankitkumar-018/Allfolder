/**
 * Builds the user-turn prompt for /ai/missing-fields.
 * A narrower call than summarize — only field-completeness checking.
 */
export const buildMissingFieldsPrompt = (intake) => `
Review the following patient intake form purely for completeness. Do not interpret medical
content — just identify which fields are missing, empty, or too vague to be useful
administratively.

Intake form data:
- Patient Name: ${intake.patientName}
- Age: ${intake.age}
- Gender: ${intake.gender}
- Phone: ${intake.phone}
- Emergency Contact: ${intake.emergencyContact || 'Not provided'}
- Symptoms: ${intake.symptoms}
- Duration: ${intake.duration || 'Not provided'}
- Allergies: ${intake.allergies || 'Not provided'}
- Current Medication: ${intake.currentMedication || 'Not provided'}
- Past Medical History: ${intake.pastMedicalHistory || 'Not provided'}
- Additional Notes: ${intake.additionalNotes || 'Not provided'}

Respond with JSON only, in exactly this shape:
{
  "missingFields": ["list of missing/incomplete standard intake fields"],
  "followUpQuestions": ["one neutral administrative question per missing field"]
}
`.trim();
