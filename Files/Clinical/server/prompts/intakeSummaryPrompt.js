/**
 * Builds the user-turn prompt for /ai/summarize.
 * Asks for an administrative summary + missing-field detection in one call.
 */
export const buildIntakeSummaryPrompt = (intake) => `
Given the following patient intake form, produce a strictly administrative summary.

Intake form data:
- Patient Name: ${intake.patientName}
- Age: ${intake.age}
- Gender: ${intake.gender}
- Phone: ${intake.phone}
- Emergency Contact: ${intake.emergencyContact || 'Not provided'}
- Symptoms (as reported by patient): ${intake.symptoms}
- Duration: ${intake.duration || 'Not provided'}
- Allergies: ${intake.allergies || 'Not provided'}
- Current Medication: ${intake.currentMedication || 'Not provided'}
- Past Medical History: ${intake.pastMedicalHistory || 'Not provided'}
- Additional Notes: ${intake.additionalNotes || 'Not provided'}

Respond with JSON only, in exactly this shape:
{
  "summary": "2-4 sentence neutral restatement of what the patient reported, no interpretation",
  "missingFields": ["list of standard intake fields that are empty or clearly incomplete"],
  "followUpQuestions": ["neutral administrative questions a receptionist should ask to fill gaps"],
  "adminNotes": ["logistics-only notes, e.g. 'form incomplete', 'consider priority scheduling due to reported duration' - never clinical risk"]
}
`.trim();
