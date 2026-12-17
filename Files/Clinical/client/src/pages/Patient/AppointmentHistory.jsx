import { useState } from 'react';
import { Box, Typography, MenuItem, TextField, Stack, Chip, Button, IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { useAppointments, useCancelAppointment } from '../../hooks/useAppointments.js';
import { APPOINTMENT_STATUSES, STATUS_COLORS } from '../../utils/constants.js';

const AppointmentHistory = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data, isLoading } = useAppointments({ status: status || undefined, page, limit });
  const cancelAppointment = useCancelAppointment();

  const columns = [
    { key: 'appointmentDate', label: 'Date', render: (row) => dayjs(row.appointmentDate).format('MMM D, YYYY') },
    { key: 'timeSlot', label: 'Time' },
    { key: 'doctor', label: 'Doctor', render: (row) => row.doctor?.name || 'Unassigned' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Chip label={row.status} color={STATUS_COLORS[row.status]} size="small" sx={{ textTransform: 'capitalize' }} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="View details">
            <IconButton size="small" onClick={() => navigate(`/patient/appointments/${row._id}`)}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {['pending', 'approved'].includes(row.status) && (
            <Tooltip title="Cancel appointment">
              <IconButton size="small" color="error" onClick={() => setCancelTarget(row)}>
                <CancelIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5">Appointment History</Typography>
        <Button variant="contained" onClick={() => navigate('/patient/book-appointment')}>
          Book Appointment
        </Button>
      </Stack>

      <Box sx={{ mb: 2, maxWidth: 240 }}>
        <TextField
          select
          fullWidth
          label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <MenuItem value="">All statuses</MenuItem>
          {APPOINTMENT_STATUSES.map((s) => (
            <MenuItem key={s} value={s} sx={{ textTransform: 'capitalize' }}>
              {s}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable
        columns={columns}
        rows={data?.appointments}
        loading={isLoading}
        emptyMessage="No appointments found"
        pagination={data?.pagination}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel appointment?"
        description={
          cancelTarget
            ? `This will cancel your appointment on ${dayjs(cancelTarget.appointmentDate).format('MMM D, YYYY')} at ${cancelTarget.timeSlot}.`
            : ''
        }
        confirmLabel="Cancel Appointment"
        confirmColor="error"
        loading={cancelAppointment.isPending}
        onClose={() => setCancelTarget(null)}
        onConfirm={async () => {
          await cancelAppointment.mutateAsync(cancelTarget._id);
          setCancelTarget(null);
        }}
      />
    </DashboardLayout>
  );
};

export default AppointmentHistory;
