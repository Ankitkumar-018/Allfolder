import { Box, Typography, Grid, Stack, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import TodayIcon from '@mui/icons-material/Today';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import { useAppointments } from '../../hooks/useAppointments.js';

const ReceptionDashboard = () => {
  const navigate = useNavigate();
  const today = dayjs().format('YYYY-MM-DD');

  const { data: todayData, isLoading: todayLoading } = useAppointments({ date: today, limit: 50 });
  const { data: pendingData } = useAppointments({ status: 'pending', limit: 1 });
  const { data: cancelledData } = useAppointments({ status: 'cancelled', limit: 1 });
  const { data: approvedData } = useAppointments({ status: 'approved', limit: 1 });

  const columns = [
    { key: 'timeSlot', label: 'Time' },
    { key: 'patient', label: 'Patient', render: (row) => row.patient?.userId?.name || '-' },
    { key: 'doctor', label: 'Doctor', render: (row) => row.doctor?.name || 'Unassigned' },
    { key: 'status', label: 'Status', render: (row) => <span style={{ textTransform: 'capitalize' }}>{row.status}</span> },
  ];

  return (
    <DashboardLayout>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h5">Reception Dashboard</Typography>
        <Button variant="contained" onClick={() => navigate('/reception/appointments')}>
          Manage Appointments
        </Button>
      </Stack>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Today's Appointments" value={todayData?.pagination?.total ?? '-'} icon={<TodayIcon />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Pending Approval" value={pendingData?.pagination?.total ?? '-'} icon={<PendingActionsIcon />} color="warning" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Approved" value={approvedData?.pagination?.total ?? '-'} icon={<EventAvailableIcon />} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Cancelled" value={cancelledData?.pagination?.total ?? '-'} icon={<EventBusyIcon />} color="error" />
        </Grid>
      </Grid>

      <Box sx={{ mb: 1 }}>
        <Typography variant="h6">Today&apos;s Schedule</Typography>
      </Box>
      {todayLoading ? <LoadingSkeleton rows={4} /> : <DataTable columns={columns} rows={todayData?.appointments} emptyMessage="No appointments scheduled for today" />}
    </DashboardLayout>
  );
};

export default ReceptionDashboard;
