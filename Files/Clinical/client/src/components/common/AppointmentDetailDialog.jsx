import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Grid,
  Divider,
  Stack,
  Alert,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import { useAppointment } from '../../hooks/useAppointments.js';
import { aiService } from '../../services/aiService.js';
import { STATUS_COLORS } from '../../utils/constants.js';
import LoadingSkeleton from './LoadingSkeleton.jsx';

const InfoRow = ({ label, value }) => (
  <Box sx={{ mb: 1.5 }}>
    <Typography variant="caption" color="text.secondary" textTransform="uppercase">
      {label}
    </Typography>
    <Typography variant="body2">{value || '-'}</Typography>
  </Box>
);

/**
 * Read/AI-action panel for a single appointment + its intake form.
 * Used by receptionist and doctor views. AI generation is gated to staff
 * roles server-side; this dialog only exposes the trigger buttons.
 */
const AppointmentDetailDialog = ({ appointmentId, open, onClose }) => {
  const { data: appointment, isLoading } = useAppointment(appointmentId);
  const queryClient = useQueryClient();
  const [aiError, setAiError] = useState('');

  const summarize = useMutation({
    mutationFn: () => aiService.summarize(appointment.intakeForm._id),
    onSuccess: () => {
      setAiError('');
      queryClient.invalidateQueries({ queryKey: ['appointment', appointmentId] });
      toast.success('AI summary generated');
    },
    onError: (err) => setAiError(err.response?.data?.message || 'Failed to generate AI summary'),
  });

  const followUp = useMutation({
    mutationFn: () => aiService.followUp(appointmentId),
    onSuccess: () => toast.success('Follow-up reminder drafted'),
    onError: (err) => setAiError(err.response?.data?.message || 'Failed to draft follow-up'),
  });

  const intake = appointment?.intakeForm;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Appointment Details</DialogTitle>
      <DialogContent dividers>
        {isLoading || !appointment ? (
          <LoadingSkeleton rows={5} />
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Visit Info
                </Typography>
                <Chip label={appointment.status} color={STATUS_COLORS[appointment.status]} size="small" sx={{ textTransform: 'capitalize' }} />
              </Stack>
              <InfoRow label="Patient" value={appointment.patient?.userId?.name} />
              <InfoRow label="Date" value={dayjs(appointment.appointmentDate).format('dddd, MMM D, YYYY')} />
              <InfoRow label="Time" value={appointment.timeSlot} />
              <InfoRow label="Doctor" value={appointment.doctor?.name || 'Unassigned'} />
              <InfoRow label="Reason for Visit" value={appointment.reasonForVisit} />

              <Divider sx={{ my: 2 }} />
              <Button
                startIcon={followUp.isPending ? <CircularProgress size={16} /> : <SmartToyIcon />}
                variant="outlined"
                size="small"
                disabled={followUp.isPending}
                onClick={() => followUp.mutate()}
              >
                Draft Follow-up Reminder
              </Button>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1 }}>
                Intake Form
              </Typography>
              {!intake ? (
                <Alert severity="info">Patient has not submitted an intake form yet.</Alert>
              ) : (
                <>
                  <InfoRow label="Symptoms" value={intake.symptoms} />
                  <InfoRow label="Duration" value={intake.duration} />
                  <InfoRow label="Allergies" value={intake.allergies} />
                  <InfoRow label="Current Medication" value={intake.currentMedication} />
                  <InfoRow label="Past Medical History" value={intake.pastMedicalHistory} />

                  <Divider sx={{ my: 2 }} />

                  {aiError && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      {aiError}
                    </Alert>
                  )}

                  <Button
                    startIcon={summarize.isPending ? <CircularProgress size={16} /> : <SmartToyIcon />}
                    variant="contained"
                    size="small"
                    disabled={summarize.isPending}
                    onClick={() => summarize.mutate()}
                    sx={{ mb: 2 }}
                  >
                    Generate AI Summary
                  </Button>

                  {intake.aiSummary?.generatedAt && (
                    <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Administrative Summary
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1.5 }}>
                        {intake.aiSummary.summary}
                      </Typography>

                      {intake.aiSummary.missingFields?.length > 0 && (
                        <>
                          <Typography variant="caption" fontWeight={700}>
                            Missing Information
                          </Typography>
                          <List dense disablePadding>
                            {intake.aiSummary.missingFields.map((f, i) => (
                              <ListItem key={i} disableGutters>
                                <ListItemText primary={`• ${f}`} />
                              </ListItem>
                            ))}
                          </List>
                        </>
                      )}

                      {intake.aiSummary.followUpQuestions?.length > 0 && (
                        <>
                          <Typography variant="caption" fontWeight={700}>
                            Reception Follow-up Questions
                          </Typography>
                          <List dense disablePadding>
                            {intake.aiSummary.followUpQuestions.map((q, i) => (
                              <ListItem key={i} disableGutters>
                                <ListItemText primary={`• ${q}`} />
                              </ListItem>
                            ))}
                          </List>
                        </>
                      )}

                      {intake.aiSummary.adminNotes?.length > 0 && (
                        <>
                          <Typography variant="caption" fontWeight={700}>
                            Administrative Notes
                          </Typography>
                          <List dense disablePadding>
                            {intake.aiSummary.adminNotes.map((n, i) => (
                              <ListItem key={i} disableGutters>
                                <ListItemText primary={`• ${n}`} />
                              </ListItem>
                            ))}
                          </List>
                        </>
                      )}
                    </Box>
                  )}
                </>
              )}
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AppointmentDetailDialog;
