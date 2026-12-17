/**
 * Builds the user-turn prompt for /ai/followup.
 * Drafts a plain, friendly appointment reminder - no clinical content.
 */
export const buildFollowUpPrompt = ({ patientName, appointmentDate, timeSlot, clinicName }) => `
Draft a short, friendly appointment reminder message for a patient. It must contain only
logistical information: greeting, appointment date/time, arrival instructions, and a thank you.
Do not mention symptoms, medical history, or any clinical content.

Details:
- Patient Name: ${patientName}
- Appointment Date: ${appointmentDate}
- Time Slot: ${timeSlot}
- Clinic Name: ${clinicName || 'the clinic'}

Respond with JSON only, in exactly this shape:
{
  "message": "the full reminder message as plain text, addressed to the patient by name"
}
`.trim();
