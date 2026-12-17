import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { appointmentService } from '../services/appointmentService.js';

export const useAppointments = (params = {}) =>
  useQuery({
    queryKey: ['appointments', params],
    queryFn: () => appointmentService.list(params),
    keepPreviousData: true,
  });

export const useAppointment = (id) =>
  useQuery({
    queryKey: ['appointment', id],
    queryFn: () => appointmentService.getById(id),
    enabled: Boolean(id),
  });

export const useCreateAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment booked successfully');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to book appointment'),
  });
};

export const useUpdateAppointmentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => appointmentService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment status updated');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update status'),
  });
};

export const useCancelAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.info('Appointment cancelled');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to cancel appointment'),
  });
};

export const useRescheduleAppointment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => appointmentService.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      toast.success('Appointment rescheduled');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to reschedule'),
  });
};
