import { Box, Typography, Button, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchOffIcon from '@mui/icons-material/SearchOff';

const NotFound = () => (
  <Box
    sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      px: 2,
      bgcolor: 'background.default',
      position: 'relative',
      overflow: 'hidden',
    }}
  >
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 480,
        height: 480,
        background: (t) =>
          t.palette.mode === 'dark'
            ? 'radial-gradient(closest-side, rgba(21,101,192,0.25), transparent)'
            : 'radial-gradient(closest-side, rgba(21,101,192,0.10), transparent)',
        pointerEvents: 'none',
      }}
    />

    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{ position: 'relative', zIndex: 1 }}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 84,
          height: 84,
          borderRadius: '50%',
          mx: 'auto',
          mb: 3,
          color: '#fff',
          backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
          boxShadow: '0 16px 40px rgba(21,101,192,0.30)',
        }}
      >
        <SearchOffIcon fontSize="large" />
      </Box>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      style={{ position: 'relative', zIndex: 1 }}
    >
      <Typography
        variant="h1"
        fontWeight={800}
        sx={{
          fontSize: { xs: '4rem', sm: '6rem' },
          backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          lineHeight: 1,
        }}
      >
        404
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        This page doesn&apos;t exist, or you don&apos;t have access to it.
      </Typography>
      <Stack direction="row" spacing={2} justifyContent="center">
        <Button component={RouterLink} to="/" variant="contained" size="large">
          Go Home
        </Button>
      </Stack>
    </motion.div>
  </Box>
);

export default NotFound;
