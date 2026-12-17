import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextField, Button, Stack, Link, Typography, Alert } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useState } from 'react';
import AuthLayout from '../../components/common/AuthLayout.jsx';
import { authService } from '../../services/authService.js';
import { forgotPasswordSchema } from '../../utils/validationSchemas.js';

const ForgotPassword = () => {
  const [devResetToken, setDevResetToken] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values) => {
    const data = await authService.forgotPassword(values);
    setSubmitted(true);
    // No email transport is configured in this build; the reset token is
    // surfaced here so the reset flow can be exercised end-to-end.
    if (data?.resetToken) setDevResetToken(data.resetToken);
  };

  return (
    <AuthLayout title="Forgot password" subtitle="We'll help you get back into your account">
      {submitted ? (
        <Stack spacing={2}>
          <Alert severity="success">If that email exists, a reset link has been generated.</Alert>
          {devResetToken && (
            <>
              <Alert severity="info">
                Dev mode (no email service configured): use this link to reset your password.
              </Alert>
              <Link component={RouterLink} to={`/reset-password/${devResetToken}`}>
                Reset your password
              </Link>
            </>
          )}
          <Typography variant="body2" textAlign="center">
            <Link component={RouterLink} to="/login">Back to sign in</Link>
          </Typography>
        </Stack>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              fullWidth
              {...register('email')}
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
            <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Reset Link'}
            </Button>
            <Typography variant="body2" textAlign="center">
              <Link component={RouterLink} to="/login">Back to sign in</Link>
            </Typography>
          </Stack>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPassword;
