import { Box, Typography, Grid, Chip, Paper, Stack, Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HistoryIcon from '@mui/icons-material/History';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import { useAppointments } from '../../hooks/useAppointments.js';
import { useAuth } from '../../hooks/useAuth.js';
import { STATUS_COLORS } from '../../utils/constants.js';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { data, isLoading } = useAppointments({ limit: 100 });
  const appointments = data?.appointments || [];

  const upcoming = appointments
    .filter((a) => ['pending', 'approved', 'rescheduled'].includes(a.status) && dayjs(a.appointmentDate).isAfter(dayjs().subtract(1, 'day')))
    .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate));

  const pendingCount = appointments.filter((a) => a.status === 'pending').length;
  const approvedCount = appointments.filter((a) => a.status === 'approved').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <DashboardLayout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5">Welcome back, {user?.name?.split(' ')[0]}</Typography>
        <Typography variant="body2" color="text.secondary">
          Here&apos;s an overview of your appointments.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Upcoming" value={upcoming.length} icon={<EventAvailableIcon />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Pending Approval" value={pendingCount} icon={<PendingActionsIcon />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Approved" value={approvedCount} icon={<CheckCircleIcon />} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Completed" value={completedCount} icon={<HistoryIcon />} color="info" />
        </Grid>
      </Grid>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">Upcoming Appointments</Typography>
        <Button component={RouterLink} to="/patient/book-appointment" variant="contained">
          Book Appointment
        </Button>
      </Stack>

      {isLoading ? (
        <LoadingSkeleton rows={3} />
      ) : upcoming.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">No upcoming appointments yet.</Typography>
        </Paper>
      ) : (
        <Stack spacing={1.5}>
          {upcoming.slice(0, 5).map((appt) => (
            <Paper
              key={appt._id}
              component={RouterLink}
              to={`/patient/appointments/${appt._id}`}
              variant="outlined"
              sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}
            >
              <Box>
                <Typography fontWeight={600}>{dayjs(appt.appointmentDate).format('dddd, MMM D, YYYY')}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {appt.timeSlot} {appt.doctor ? `with ${appt.doctor.name}` : ''}
                </Typography>
              </Box>
              <Chip label={appt.status} color={STATUS_COLORS[appt.status]} size="small" sx={{ textTransform: 'capitalize' }} />
            </Paper>
          ))}
        </Stack>
      )}
    </DashboardLayout>
  );
};

export default PatientDashboard;
