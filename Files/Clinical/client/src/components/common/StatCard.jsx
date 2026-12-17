import { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion, animate } from 'framer-motion';

const useCountUp = (value) => {
  const numeric = Number(value);
  const [display, setDisplay] = useState(Number.isFinite(numeric) ? 0 : value);

  useEffect(() => {
    if (!Number.isFinite(numeric)) {
      setDisplay(value);
      return undefined;
    }
    const controls = animate(0, numeric, {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return display;
};

const StatCard = ({ label, value, icon, color = 'primary' }) => {
  const display = useCountUp(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          height: '100%',
          transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
          '&:hover': {
            boxShadow: (t) => (t.palette.mode === 'dark' ? '0 12px 30px rgba(0,0,0,0.35)' : '0 12px 30px rgba(15,32,65,0.10)'),
            borderColor: `${color}.main`,
          },
        }}
      >
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 48,
              height: 48,
              borderRadius: 3,
              color: `${color}.main`,
              bgcolor: (t) => alpha(t.palette[color]?.main || t.palette.primary.main, t.palette.mode === 'dark' ? 0.18 : 0.12),
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={800}>
              {display}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {label}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default StatCard;
