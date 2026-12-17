import { useState } from 'react';
import { Typography, TextField, MenuItem, Grid, IconButton, Tooltip, Switch } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DeleteIcon from '@mui/icons-material/Delete';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import DataTable from '../../components/common/DataTable.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { adminService } from '../../services/adminService.js';

const ROLE_OPTIONS = ['patient', 'receptionist', 'doctor', 'admin'];

const ManageUsers = () => {
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { role, search, page, limit }],
    queryFn: () => adminService.listUsers({ role: role || undefined, search: search || undefined, page, limit }),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, payload }) => adminService.updateUser(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User updated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update user'),
  });

  const deleteUser = useMutation({
    mutationFn: adminService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete user'),
  });

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => (
        <TextField
          select
          size="small"
          value={row.role}
          onChange={(e) => updateUser.mutate({ id: row._id, payload: { role: e.target.value } })}
          sx={{ minWidth: 130, textTransform: 'capitalize' }}
        >
          {ROLE_OPTIONS.map((r) => (
            <MenuItem key={r} value={r} sx={{ textTransform: 'capitalize' }}>
              {r}
            </MenuItem>
          ))}
        </TextField>
      ),
    },
    { key: 'createdAt', label: 'Joined', render: (row) => dayjs(row.createdAt).format('MMM D, YYYY') },
    {
      key: 'isActive',
      label: 'Active',
      render: (row) => (
        <Switch
          checked={row.isActive}
          onChange={(e) => updateUser.mutate({ id: row._id, payload: { isActive: e.target.checked } })}
        />
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Tooltip title="Delete user">
          <IconButton size="small" color="error" onClick={() => setDeleteTarget(row)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        Manage Users
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4} md={3}>
          <TextField
            select
            fullWidth
            label="Role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <MenuItem value="">All roles</MenuItem>
            {ROLE_OPTIONS.map((r) => (
              <MenuItem key={r} value={r} sx={{ textTransform: 'capitalize' }}>
                {r}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12} sm={8} md={5}>
          <TextField
            fullWidth
            label="Search by name or email"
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
        rows={data?.users}
        loading={isLoading}
        emptyMessage="No users found"
        pagination={data?.pagination}
        onPageChange={setPage}
        onLimitChange={(l) => {
          setLimit(l);
          setPage(1);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this user?"
        description={deleteTarget ? `This will permanently remove ${deleteTarget.name} (${deleteTarget.email}). This cannot be undone.` : ''}
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteUser.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          await deleteUser.mutateAsync(deleteTarget._id);
          setDeleteTarget(null);
        }}
      />
    </DashboardLayout>
  );
};

export default ManageUsers;
