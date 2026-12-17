import { Box, Paper, Typography, Stack, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { Link as RouterLink } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

const PANEL_POINTS = [
  { icon: <EventAvailableIcon fontSize="small" />, text: 'Book and track appointments in seconds' },
  { icon: <AssignmentTurnedInIcon fontSize="small" />, text: 'Structured intake, ready for your care team' },
  { icon: <ShieldOutlinedIcon fontSize="small" />, text: 'Secure, role-based access for every user' },
];

const AuthLayout = ({ title, subtitle, children }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Branding panel */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '42%',
          minWidth: 420,
          p: 6,
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: 'linear-gradient(155deg, #1565C0 0%, #0D47A1 55%, #00695C 100%)',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: -120,
            right: -120,
            width: 380,
            height: 380,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(255,255,255,0.14), transparent)',
          }}
        />
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            bottom: -160,
            left: -100,
            width: 420,
            height: 420,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(255,255,255,0.08), transparent)',
          }}
        />

        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Stack component={RouterLink} to="/" direction="row" alignItems="center" spacing={1.5} sx={{ textDecoration: 'none', color: '#fff', position: 'relative', zIndex: 1 }}>
            <Box sx={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.16)' }}>
              <LocalHospitalIcon />
            </Box>
            <Typography variant="h6" fontWeight={800}>
              Clinic Intake System
            </Typography>
          </Stack>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <Typography variant="h4" fontWeight={800} sx={{ mb: 2, maxWidth: 380 }}>
            Care coordination, organized in one place
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.88, mb: 4, maxWidth: 380 }}>
            Everything your clinic needs to manage bookings and intake — without ever replacing
            clinical judgment.
          </Typography>
          <Stack spacing={2}>
            {PANEL_POINTS.map((p, i) => (
              <motion.div
                key={p.text}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.25 + i * 0.1 }}
              >
                <Stack direction="row" alignItems="center" spacing={1.5}>
                  <Box sx={{ display: 'grid', placeItems: 'center', width: 32, height: 32, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.14)', flexShrink: 0 }}>
                    {p.icon}
                  </Box>
                  <Typography variant="body2" sx={{ opacity: 0.92 }}>
                    {p.text}
                  </Typography>
                </Stack>
              </motion.div>
            ))}
          </Stack>
        </motion.div>

        <Typography variant="caption" sx={{ opacity: 0.6, position: 'relative', zIndex: 1 }}>
          © {new Date().getFullYear()} Clinic Appointment &amp; Intake System
        </Typography>
      </Box>

      {/* Form panel */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'background.default',
          px: 2,
          py: 6,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%', maxWidth: 440 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 4, display: { xs: 'flex', md: 'none' } }}>
            <LocalHospitalIcon color="primary" />
            <Typography variant="h6" fontWeight={800}>
              Clinic Intake System
            </Typography>
          </Stack>

          <Paper
            elevation={0}
            variant="outlined"
            sx={{
              p: { xs: 3, sm: 4.5 },
              borderRadius: 5,
              boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.35)' : '0 20px 60px rgba(15,32,65,0.08)',
            }}
          >
            <Stack spacing={0.5} sx={{ mb: 3.5 }}>
              <Typography variant="h5" fontWeight={800}>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant="body2" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Stack>
            {children}
          </Paper>
        </motion.div>
      </Box>
    </Box>
  );
};

export default AuthLayout;
