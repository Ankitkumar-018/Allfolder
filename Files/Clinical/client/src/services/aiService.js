import axiosInstance from './axiosInstance.js';

export const aiService = {
  summarize: (intakeFormId) =>
    axiosInstance.post('/ai/summarize', { intakeFormId }).then((r) => r.data.data),
  missingFields: (intakeFormId) =>
    axiosInstance.post('/ai/missing-fields', { intakeFormId }).then((r) => r.data.data),
  followUp: (appointmentId) =>
    axiosInstance.post('/ai/followup', { appointmentId }).then((r) => r.data.data),
};
