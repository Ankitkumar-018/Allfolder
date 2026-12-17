import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Chip,
  Stack,
  IconButton,
  Tooltip,
  Menu,
  MenuItem as MenuOption,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import AppointmentDetailDialog from '../../components/common/AppointmentDetailDialog.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { useAppointments, useUpdateAppointmentStatus } from '../../hooks/useAppointments.js';
import { APPOINTMENT_STATUSES, STATUS_COLORS } from '../../utils/constants.js';

const ManageAppointments = () => {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [selectedId, setSelectedId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuRow, setMenuRow] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // { row, status }

  const { data, isLoading } = useAppointments({
    status: status || undefined,
    date: date || undefined,
    search: search || undefined,
    page,
    limit,
  });
  const updateStatus = useUpdateAppointmentStatus();

  const openMenu = (e, row) => {
    setMenuAnchor(e.currentTarget);
    setMenuRow(row);
  };
  const closeMenu = () => {
    setMenuAnchor(null);
    setMenuRow(null);
  };

  const columns = [
    { key: 'appointmentDate', label: 'Date', render: (row) => dayjs(row.appointmentDate).format('MMM D, YYYY') },
    { key: 'timeSlot', label: 'Time' },
    { key: 'patient', label: 'Patient', render: (row) => row.patient?.userId?.name || '-' },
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
          <Tooltip title="View details & AI tools">
            <IconButton size="small" onClick={() => setSelectedId(row._id)}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="More actions">
            <IconButton size="small" onClick={(e) => openMenu(e, row)}>
              <MoreVertIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        Manage Appointments
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4} md={3}>
          <TextField
            select
            fullWidth
            label="Status"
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
        </Grid>
        <Grid item xs={12} sm={4} md={3}>
          <TextField
            fullWidth
            type="date"
            label="Date"
            InputLabelProps={{ shrink: true }}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setPage(1);
            }}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={4}>
          <TextField
            fullWidth
            label="Search by patient name"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </Grid>
      </Grid>

      <DataTable
        columns={columns}
        rows={data?.appointments}
        loading={isLoading}
        emptyMessage="No appointments match these filters"
        pagination={data?.pagination}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
      />

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu}>
        <MenuOption
          onClick={() => {
            setConfirmAction({ row: menuRow, status: 'approved' });
            closeMenu();
          }}
        >
          Approve
        </MenuOption>
        <MenuOption
          onClick={() => {
            setConfirmAction({ row: menuRow, status: 'rejected' });
            closeMenu();
          }}
        >
          Reject
        </MenuOption>
        <MenuOption
          onClick={() => {
            setConfirmAction({ row: menuRow, status: 'completed' });
            closeMenu();
          }}
        >
          Mark Completed
        </MenuOption>
        <MenuOption
          onClick={() => {
            setConfirmAction({ row: menuRow, status: 'cancelled' });
            closeMenu();
          }}
        >
          Cancel
        </MenuOption>
      </Menu>

      {selectedId && (
        <AppointmentDetailDialog appointmentId={selectedId} open={Boolean(selectedId)} onClose={() => setSelectedId(null)} />
      )}

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={`Mark appointment as ${confirmAction?.status}?`}
        description={
          confirmAction
            ? `${confirmAction.row.patient?.userId?.name || 'This patient'}'s appointment on ${dayjs(confirmAction.row.appointmentDate).format('MMM D, YYYY')} will be marked as ${confirmAction.status}.`
            : ''
        }
        confirmLabel="Confirm"
        loading={updateStatus.isPending}
        onClose={() => setConfirmAction(null)}
        onConfirm={async () => {
          await updateStatus.mutateAsync({ id: confirmAction.row._id, status: confirmAction.status });
          setConfirmAction(null);
        }}
      />
    </DashboardLayout>
  );
};

export default ManageAppointments;
