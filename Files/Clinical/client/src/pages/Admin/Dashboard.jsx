import { useQuery } from '@tanstack/react-query';
import { Typography, Grid, Paper, Box } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import { PieChart } from '@mui/x-charts/PieChart';
import { LineChart } from '@mui/x-charts/LineChart';
import GroupIcon from '@mui/icons-material/Group';
import EventNoteIcon from '@mui/icons-material/EventNote';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import { adminService } from '../../services/adminService.js';

const AdminDashboard = () => {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: adminService.getDashboard });

  if (isLoading || !data) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    );
  }

  const statusEntries = Object.entries(data.statusCounts || {});
  const roleEntries = Object.entries(data.usersByRole || {});

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        Admin Dashboard
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Total Users" value={data.totalUsers} icon={<GroupIcon />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Total Patients" value={data.totalPatients} icon={<PeopleAltIcon />} color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Total Appointments" value={data.totalAppointments} icon={<EventNoteIcon />} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard label="Intake Forms Submitted" value={data.totalIntakeForms} icon={<AssignmentIcon />} color="info" />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Appointments Booked (Last 14 Days)
            </Typography>
            {data.dailyTrend?.length ? (
              <LineChart
                height={280}
                xAxis={[{ scaleType: 'point', data: data.dailyTrend.map((d) => d.date.slice(5)) }]}
                series={[{ data: data.dailyTrend.map((d) => d.count), label: 'Appointments', color: '#1565C0' }]}
              />
            ) : (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">No appointment activity in this period</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={5}>
          <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Users by Role
            </Typography>
            {roleEntries.length ? (
              <PieChart
                height={280}
                series={[
                  {
                    data: roleEntries.map(([role, count], i) => ({ id: i, value: count, label: role })),
                    innerRadius: 40,
                  },
                ]}
              />
            ) : (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">No users yet</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
              Appointments by Status
            </Typography>
            {statusEntries.length ? (
              <BarChart
                height={280}
                xAxis={[{ scaleType: 'band', data: statusEntries.map(([status]) => status) }]}
                series={[{ data: statusEntries.map(([, count]) => count), label: 'Appointments', color: '#00897B' }]}
              />
            ) : (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Typography color="text.secondary">No appointments yet</Typography>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </DashboardLayout>
  );
};

export default AdminDashboard;
