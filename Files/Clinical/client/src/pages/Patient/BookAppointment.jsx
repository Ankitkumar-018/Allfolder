import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Typography, TextField, MenuItem, Button, Paper, Stack, Alert } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { useCreateAppointment } from '../../hooks/useAppointments.js';
import { appointmentSchema } from '../../utils/validationSchemas.js';
import { TIME_SLOTS } from '../../utils/constants.js';

const BookAppointment = () => {
  const navigate = useNavigate();
  const createAppointment = useCreateAppointment();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { appointmentDate: dayjs().add(1, 'day').format('YYYY-MM-DD'), timeSlot: '', reasonForVisit: '' },
  });

  const onSubmit = async (values) => {
    await createAppointment.mutateAsync(values);
    navigate('/patient/appointments');
  };

  return (
    <DashboardLayout>
      <Typography variant="h5" gutterBottom>
        Book an Appointment
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose a date and time. Your booking will be reviewed by our reception team.
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, maxWidth: 520 }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={2}>
            {createAppointment.isError && (
              <Alert severity="error">
                {createAppointment.error?.response?.data?.message || 'Failed to book appointment'}
              </Alert>
            )}
            <TextField
              label="Appointment Date"
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: dayjs().format('YYYY-MM-DD') }}
              {...register('appointmentDate')}
              error={Boolean(errors.appointmentDate)}
              helperText={errors.appointmentDate?.message}
            />
            <Controller
              name="timeSlot"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Time Slot"
                  fullWidth
                  error={Boolean(errors.timeSlot)}
                  helperText={errors.timeSlot?.message}
                >
                  {TIME_SLOTS.map((slot) => (
                    <MenuItem key={slot} value={slot}>
                      {slot}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
            <TextField
              label="Reason for Visit (optional)"
              multiline
              minRows={3}
              fullWidth
              {...register('reasonForVisit')}
              error={Boolean(errors.reasonForVisit)}
              helperText={errors.reasonForVisit?.message}
            />
            <Box>
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                {isSubmitting ? 'Booking...' : 'Book Appointment'}
              </Button>
            </Box>
          </Stack>
        </form>
      </Paper>
    </DashboardLayout>
  );
};

export default BookAppointment;
