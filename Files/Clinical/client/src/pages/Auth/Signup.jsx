import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField, Button, Stack, Link, Typography, Alert, MenuItem } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { toast } from 'react-toastify';
import AuthLayout from '../../components/common/AuthLayout.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { signupSchema } from '../../utils/validationSchemas.js';

const ROLE_OPTIONS = [
  { value: 'patient', label: 'Patient' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'doctor', label: 'Doctor' },
];

const Signup = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signupSchema), defaultValues: { role: 'patient' } });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await registerUser(values);
      toast.success('Account created successfully!');
      navigate(user.role === 'patient' ? '/patient/dashboard' : `/${user.role}/dashboard`, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthLayout title="Create an account" subtitle="Book appointments and manage your care">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField
            label="Full Name"
            fullWidth
            {...register('name')}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            label="Phone (optional)"
            fullWidth
            {...register('phone')}
            error={Boolean(errors.phone)}
            helperText={errors.phone?.message}
          />
          <TextField
            select
            label="I am a..."
            fullWidth
            defaultValue="patient"
            {...register('role')}
            error={Boolean(errors.role)}
            helperText={errors.role?.message}
          >
            {ROLE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Password"
            type="password"
            fullWidth
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Sign Up'}
          </Button>
          <Typography variant="body2" textAlign="center">
            Already have an account? <Link component={RouterLink} to="/login">Sign in</Link>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};

export default Signup;
