import { useState } from 'react';
import { Typography, Stack, IconButton, Tooltip, Chip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import AppointmentDetailDialog from '../../components/common/AppointmentDetailDialog.jsx';
import { useAppointments } from '../../hooks/useAppointments.js';
import { STATUS_COLORS } from '../../utils/constants.js';

const DoctorDashboard = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedId, setSelectedId] = useState(null);

  const { data, isLoading } = useAppointments({ page, limit });

  const columns = [
    { key: 'appointmentDate', label: 'Date', render: (row) => dayjs(row.appointmentDate).format('MMM D, YYYY') },
    { key: 'timeSlot', label: 'Time' },
    { key: 'patient', label: 'Patient', render: (row) => row.patient?.userId?.name || '-' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Chip label={row.status} color={STATUS_COLORS[row.status]} size="small" sx={{ textTransform: 'capitalize' }} />,
    },
    {
      key: 'actions',
      label: 'Intake Summary',
      render: (row) => (
        <Tooltip title="View intake summary">
          <IconButton size="small" onClick={() => setSelectedId(row._id)}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Stack sx={{ mb: 3 }}>
        <Typography variant="h5">Doctor Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          Your appointment schedule and patient intake summaries. This view does not provide
          diagnostic tools.
        </Typography>
      </Stack>

      <DataTable
        columns={columns}
        rows={data?.appointments}
        loading={isLoading}
        emptyMessage="No appointments assigned yet"
        pagination={data?.pagination}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
      />

      {selectedId && (
        <AppointmentDetailDialog appointmentId={selectedId} open={Boolean(selectedId)} onClose={() => setSelectedId(null)} />
      )}
    </DashboardLayout>
  );
};

export default DoctorDashboard;
