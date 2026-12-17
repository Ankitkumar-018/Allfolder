import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField, Button, Stack, Link, Typography, Alert } from '@mui/material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { toast } from 'react-toastify';
import AuthLayout from '../../components/common/AuthLayout.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { loginSchema } from '../../utils/validationSchemas.js';
import { ROLES } from '../../utils/constants.js';

const dashboardPathFor = (role) =>
  ({
    [ROLES.PATIENT]: '/patient/dashboard',
    [ROLES.RECEPTIONIST]: '/reception/dashboard',
    [ROLES.DOCTOR]: '/doctor/dashboard',
    [ROLES.ADMIN]: '/admin/dashboard',
  })[role] || '/patient/dashboard';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const redirectTo = location.state?.from?.pathname || dashboardPathFor(user.role);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed. Please try again.');
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your appointments">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack spacing={2}>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField
            label="Email"
            type="email"
            fullWidth
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />
          <Link component={RouterLink} to="/forgot-password" variant="body2" textAlign="right">
            Forgot password?
          </Link>
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Button>
          <Typography variant="body2" textAlign="center">
            Don&apos;t have an account? <Link component={RouterLink} to="/signup">Sign up</Link>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};

export default Login;
