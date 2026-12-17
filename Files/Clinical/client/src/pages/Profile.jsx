import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Typography, TextField, MenuItem, Button, Paper, Stack, Grid, Chip } from '@mui/material';
import { toast } from 'react-toastify';
import DashboardLayout from '../components/common/DashboardLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { authService } from '../services/authService.js';
import { profileSchema } from '../utils/validationSchemas.js';

const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'unknown'];

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  const isPatient = user?.role === 'patient';

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name || '', phone: user?.phone || '' } });

  useEffect(() => {
    refreshProfile().then((freshUser) => {
      reset({ name: freshUser.name, phone: freshUser.phone || '' });
    });
    // Only refresh once when the page mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (values) => {
    try {
      await authService.updateProfile(values);
      await refreshProfile();
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        My Profile
      </Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
        <Chip label={user?.role} color="primary" sx={{ textTransform: 'capitalize' }} />
        <Chip label={user?.email} variant="outlined" />
      </Stack>

      <Paper variant="outlined" sx={{ p: 3, maxWidth: 720 }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Full Name"
                fullWidth
                {...register('name')}
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Phone" fullWidth {...register('phone')} />
            </Grid>

            {isPatient && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Date of Birth"
                    type="date"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    {...register('dateOfBirth')}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="gender"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select label="Gender" fullWidth value={field.value || ''}>
                        {GENDERS.map((g) => (
                          <MenuItem key={g} value={g}>
                            {g.replace(/_/g, ' ')}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Address" fullWidth {...register('address')} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="bloodGroup"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select label="Blood Group" fullWidth value={field.value || 'unknown'}>
                        {BLOOD_GROUPS.map((b) => (
                          <MenuItem key={b} value={b}>
                            {b}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField label="Past Medical History" multiline minRows={2} fullWidth {...register('pastMedicalHistory')} />
                </Grid>
              </>
            )}
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </Box>
        </form>
      </Paper>
    </DashboardLayout>
  );
};

export default Profile;
