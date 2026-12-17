import { Box, Button, Container, Grid, Typography, Stack, Paper, Chip, useTheme } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

const FEATURES = [
  {
    icon: <EventAvailableIcon fontSize="large" />,
    title: 'Simple appointment booking',
    description: 'Patients book, reschedule, and track appointments in a few clicks.',
  },
  {
    icon: <AssignmentTurnedInIcon fontSize="large" />,
    title: 'Structured intake forms',
    description: 'Capture symptoms, history, and contacts in one consistent format.',
  },
  {
    icon: <SmartToyIcon fontSize="large" />,
    title: 'Administrative AI assistant',
    description:
      'Summarizes intake forms and flags missing information for staff — never diagnoses or prescribes.',
  },
  {
    icon: <NotificationsActiveIcon fontSize="large" />,
    title: 'Real-time reminders',
    description: 'Automated notifications keep patients and staff aligned on every status change.',
  },
  {
    icon: <VerifiedUserIcon fontSize="large" />,
    title: 'Role-based access',
    description: 'Patients, reception, doctors, and admins each get a workspace built for their job.',
  },
  {
    icon: <ShieldOutlinedIcon fontSize="large" />,
    title: 'Secure by design',
    description: 'JWT auth, rate limiting, and sanitized inputs protect every request.',
  },
];

const STATS = [
  { value: '50+', label: 'Patients onboarded' },
  { value: '100+', label: 'Appointments tracked' },
  { value: '24/7', label: 'Booking availability' },
  { value: '0', label: 'Diagnoses made by AI' },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

const Landing = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', overflowX: 'hidden', position: 'relative' }}>
      {/* Decorative gradient backdrop */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: -160,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 1100,
          height: 700,
          maxWidth: '160vw',
          background: isDark
            ? 'radial-gradient(closest-side, rgba(21,101,192,0.35), transparent)'
            : 'radial-gradient(closest-side, rgba(21,101,192,0.16), transparent)',
          filter: 'blur(10px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 260,
          right: -220,
          width: 600,
          height: 600,
          background: isDark
            ? 'radial-gradient(closest-side, rgba(0,137,123,0.30), transparent)'
            : 'radial-gradient(closest-side, rgba(0,137,123,0.14), transparent)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Nav */}
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{ pt: 4, pb: { xs: 4, md: 6 } }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 38,
                height: 38,
                borderRadius: 2.5,
                backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
                color: '#fff',
              }}
            >
              <LocalHospitalIcon fontSize="small" />
            </Box>
            <Typography variant="h6" fontWeight={800}>
              Clinic Appointment &amp; Intake System
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1.5} sx={{ display: { xs: 'none', sm: 'flex' } }}>
            <Button component={RouterLink} to="/login" color="inherit">
              Sign In
            </Button>
            <Button component={RouterLink} to="/signup" variant="contained">
              Get Started
            </Button>
          </Stack>
        </Stack>

        {/* Hero */}
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={7}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
              <Chip
                label="AI-assisted, human-led care coordination"
                size="small"
                sx={{
                  mb: 2.5,
                  fontWeight: 700,
                  bgcolor: isDark ? 'rgba(21,101,192,0.18)' : 'rgba(21,101,192,0.08)',
                  color: 'primary.main',
                }}
              />
              <Typography variant="h2" sx={{ fontSize: { xs: '2.1rem', sm: '2.7rem', md: '3.2rem' }, mb: 2.5, lineHeight: 1.12 }}>
                Appointments and intake,{' '}
                <Box component="span" sx={{ backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                  organized
                </Box>{' '}
                for your whole clinic
              </Typography>
              <Typography variant="h6" color="text.secondary" fontWeight={400} sx={{ mb: 4, maxWidth: 560 }}>
                Patients book and complete intake online. Reception and clinical staff get a clear
                queue, AI-drafted summaries, and reminders — without ever replacing clinical
                judgment.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  component={RouterLink}
                  to="/signup"
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                >
                  Get Started
                </Button>
                <Button component={RouterLink} to="/login" variant="outlined" size="large">
                  Sign In
                </Button>
              </Stack>

              <Stack direction="row" spacing={{ xs: 3, sm: 5 }} sx={{ mt: 6, flexWrap: 'wrap', rowGap: 2 }}>
                {STATS.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15 + i * 0.08 }}
                  >
                    <Typography variant="h5" fontWeight={800}>
                      {s.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {s.label}
                    </Typography>
                  </motion.div>
                ))}
              </Stack>
            </motion.div>
          </Grid>
          <Grid item xs={12} md={5}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -4 }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  borderRadius: 5,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.4)' : '0 20px 60px rgba(15,32,65,0.10)',
                  position: 'relative',
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: 'grid',
                      placeItems: 'center',
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      bgcolor: isDark ? 'rgba(0,137,123,0.2)' : 'rgba(0,137,123,0.1)',
                      color: 'secondary.main',
                    }}
                  >
                    <ShieldOutlinedIcon />
                  </Box>
                  <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                    AI Guardrail
                  </Typography>
                </Stack>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  "This system does not diagnose conditions or recommend medication. It only
                  summarizes what a patient reported and highlights missing paperwork."
                </Typography>
                <Stack spacing={1.5}>
                  {['Never diagnoses', 'Never prescribes', 'Flags missing information only'].map((t) => (
                    <Stack direction="row" spacing={1.25} alignItems="center" key={t}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'secondary.main', flexShrink: 0 }} />
                      <Typography variant="body2" color="text.secondary">
                        {t}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Paper>
            </motion.div>
          </Grid>
        </Grid>

        {/* Features */}
        <Box sx={{ mt: { xs: 10, md: 14 } }}>
          <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.5 }}>
            <Typography variant="overline" color="secondary.main" fontWeight={700}>
              Everything staff need
            </Typography>
            <Typography variant="h4" sx={{ mb: 6, maxWidth: 560 }}>
              Built for the way clinics actually run
            </Typography>
          </motion.div>

          <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
            <Grid container spacing={3}>
              {FEATURES.map((f) => (
                <Grid item xs={12} sm={6} md={4} key={f.title}>
                  <motion.div variants={item} whileHover={{ y: -6 }} style={{ height: '100%' }}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 3.5,
                        height: '100%',
                        borderRadius: 4,
                        transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
                        '&:hover': {
                          boxShadow: isDark ? '0 16px 40px rgba(0,0,0,0.35)' : '0 16px 40px rgba(15,32,65,0.10)',
                          borderColor: 'primary.main',
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: 'grid',
                          placeItems: 'center',
                          width: 56,
                          height: 56,
                          borderRadius: 3,
                          mb: 2.5,
                          color: '#fff',
                          backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
                        }}
                      >
                        {f.icon}
                      </Box>
                      <Typography variant="h6" gutterBottom fontWeight={700}>
                        {f.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {f.description}
                      </Typography>
                    </Paper>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Box>

        {/* CTA banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <Paper
            elevation={0}
            sx={{
              mt: { xs: 10, md: 14 },
              p: { xs: 4, md: 7 },
              borderRadius: 6,
              textAlign: 'center',
              color: '#fff',
              backgroundImage: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 55%, #00695C 100%)',
              boxShadow: '0 24px 60px rgba(13,71,161,0.35)',
            }}
          >
            <Typography variant="h4" fontWeight={800} sx={{ mb: 1.5 }}>
              Ready to streamline your clinic?
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, opacity: 0.9, maxWidth: 520, mx: 'auto' }}>
              Create an account and start booking appointments or managing your clinic's queue in
              minutes.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
              <Button
                component={RouterLink}
                to="/signup"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: '#fff',
                  color: 'primary.dark',
                  '&:hover': { bgcolor: '#EAF2FF' },
                }}
              >
                Create free account
              </Button>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                size="large"
                sx={{ borderColor: 'rgba(255,255,255,0.6)', color: '#fff', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}
              >
                Sign In
              </Button>
            </Stack>
          </Paper>
        </motion.div>

        {/* Footer */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          justifyContent="space-between"
          alignItems="center"
          sx={{ py: 6, mt: 4, borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Clinic Appointment &amp; Intake System
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Built for administrative support — not a substitute for clinical judgment.
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
};

export default Landing;
