import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { Box, Typography, Paper, Chip, Stack, Button, Grid, Divider } from '@mui/material';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import { useAppointment } from '../../hooks/useAppointments.js';
import { STATUS_COLORS } from '../../utils/constants.js';

const InfoRow = ({ label, value }) => (
  <Box sx={{ mb: 1.5 }}>
    <Typography variant="caption" color="text.secondary" textTransform="uppercase">
      {label}
    </Typography>
    <Typography variant="body1">{value || '-'}</Typography>
  </Box>
);

const AppointmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: appointment, isLoading } = useAppointment(id);

  return (
    <DashboardLayout>
      <Button onClick={() => navigate(-1)} sx={{ mb: 2 }}>
        &larr; Back
      </Button>

      {isLoading || !appointment ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                <Typography variant="h6">Appointment Details</Typography>
                <Chip label={appointment.status} color={STATUS_COLORS[appointment.status]} sx={{ textTransform: 'capitalize' }} />
              </Stack>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <InfoRow label="Date" value={dayjs(appointment.appointmentDate).format('dddd, MMM D, YYYY')} />
                </Grid>
                <Grid item xs={6}>
                  <InfoRow label="Time" value={appointment.timeSlot} />
                </Grid>
                <Grid item xs={6}>
                  <InfoRow label="Doctor" value={appointment.doctor?.name || 'Not yet assigned'} />
                </Grid>
                <Grid item xs={6}>
                  <InfoRow label="Booked On" value={dayjs(appointment.createdAt).format('MMM D, YYYY')} />
                </Grid>
                <Grid item xs={12}>
                  <InfoRow label="Reason for Visit" value={appointment.reasonForVisit} />
                </Grid>
                {appointment.notes && (
                  <Grid item xs={12}>
                    <InfoRow label="Reception Notes" value={appointment.notes} />
                  </Grid>
                )}
              </Grid>
            </Paper>
          </Grid>

          <Grid item xs={12} md={5}>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Intake Form
              </Typography>
              {appointment.intakeForm ? (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    You&apos;ve completed the intake form for this appointment.
                  </Typography>
                  <Button
                    component={RouterLink}
                    to={`/patient/appointments/${appointment._id}/intake`}
                    variant="outlined"
                    fullWidth
                  >
                    View / Edit Intake Form
                  </Button>
                </>
              ) : (
                <>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Please fill out your intake form before your appointment.
                  </Typography>
                  <Button
                    component={RouterLink}
                    to={`/patient/appointments/${appointment._id}/intake`}
                    variant="contained"
                    fullWidth
                  >
                    Fill Intake Form
                  </Button>
                </>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}
    </DashboardLayout>
  );
};

export default AppointmentDetails;
