import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Typography, TextField, MenuItem, Button, Paper, Stack, Alert, Grid } from '@mui/material';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import LoadingSkeleton from '../../components/common/LoadingSkeleton.jsx';
import { intakeService } from '../../services/intakeService.js';
import { intakeFormSchema } from '../../utils/validationSchemas.js';

const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const IntakeFormPage = () => {
  const { id: appointmentId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existingIntake, isLoading } = useQuery({
    queryKey: ['intake', appointmentId],
    queryFn: () => intakeService.getByAppointment(appointmentId),
    retry: false,
    // 404 just means no intake exists yet - not an error state for this page.
    throwOnError: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: {
      patientName: '',
      age: '',
      gender: 'prefer_not_to_say',
      phone: '',
      emergencyContact: '',
      symptoms: '',
      duration: '',
      allergies: '',
      currentMedication: '',
      pastMedicalHistory: '',
      additionalNotes: '',
    },
  });

  useEffect(() => {
    if (existingIntake) reset(existingIntake);
  }, [existingIntake, reset]);

  const saveMutation = useMutation({
    mutationFn: (values) =>
      existingIntake
        ? intakeService.update(existingIntake._id, values)
        : intakeService.create({ appointmentId, ...values }),
    onSuccess: () => {
      toast.success('Intake form saved successfully');
      queryClient.invalidateQueries({ queryKey: ['intake', appointmentId] });
      queryClient.invalidateQueries({ queryKey: ['appointment', appointmentId] });
      navigate(`/patient/appointments/${appointmentId}`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to save intake form'),
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <LoadingSkeleton rows={6} />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        {existingIntake ? 'Edit Intake Form' : 'Fill Intake Form'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        This information helps our clinic staff prepare for your visit. It is not used for
        automated diagnosis.
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, maxWidth: 720 }}>
        <form onSubmit={handleSubmit((values) => saveMutation.mutate(values))} noValidate>
          {saveMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {saveMutation.error?.response?.data?.message || 'Something went wrong'}
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Patient Name"
                fullWidth
                {...register('patientName')}
                error={Boolean(errors.patientName)}
                helperText={errors.patientName?.message}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                label="Age"
                type="number"
                fullWidth
                {...register('age')}
                error={Boolean(errors.age)}
                helperText={errors.age?.message}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <Controller
                name="gender"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Gender" fullWidth error={Boolean(errors.gender)} helperText={errors.gender?.message}>
                    {GENDERS.map((g) => (
                      <MenuItem key={g.value} value={g.value}>
                        {g.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Phone"
                fullWidth
                {...register('phone')}
                error={Boolean(errors.phone)}
                helperText={errors.phone?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Emergency Contact" fullWidth {...register('emergencyContact')} />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Symptoms"
                multiline
                minRows={2}
                fullWidth
                {...register('symptoms')}
                error={Boolean(errors.symptoms)}
                helperText={errors.symptoms?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Duration (e.g. 3 days)" fullWidth {...register('duration')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Allergies" fullWidth {...register('allergies')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Current Medication" fullWidth {...register('currentMedication')} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Past Medical History" fullWidth {...register('pastMedicalHistory')} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Additional Notes" multiline minRows={2} fullWidth {...register('additionalNotes')} />
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Intake Form'}
            </Button>
          </Box>
        </form>
      </Paper>
    </DashboardLayout>
  );
};

export default IntakeFormPage;
