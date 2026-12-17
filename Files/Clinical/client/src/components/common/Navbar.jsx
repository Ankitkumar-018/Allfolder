import { AppBar, Toolbar, Typography, IconButton, Box, Avatar, Menu, MenuItem, Divider, useMediaQuery, useTheme } from '@mui/material';
import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import MenuIcon from '@mui/icons-material/Menu';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { useAuth } from '../../hooks/useAuth.js';
import { ThemeModeContext } from '../../context/ThemeModeContext.jsx';
import NotificationBell from './NotificationBell.jsx';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useContext(ThemeModeContext);
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:900px)');
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    setAnchorEl(null);
    logout();
    navigate('/login');
  };

  return (
    <AppBar
      position="fixed"
      color="default"
      elevation={0}
      sx={{
        borderBottom: '1px solid',
        borderColor: 'divider',
        zIndex: (t) => t.zIndex.drawer + 1,
        bgcolor: theme.palette.mode === 'dark' ? 'rgba(17,26,43,0.72)' : 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(12px)',
        boxShadow: scrolled ? '0 4px 20px rgba(15,32,65,0.08)' : 'none',
        transition: 'box-shadow 0.25s ease',
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        {isMobile && user && (
          <IconButton edge="start" onClick={onMenuClick}>
            <MenuIcon />
          </IconButton>
        )}
        <Box
          sx={{
            display: 'grid',
            placeItems: 'center',
            width: 32,
            height: 32,
            borderRadius: 2,
            color: '#fff',
            backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
          }}
        >
          <LocalHospitalIcon fontSize="small" />
        </Box>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
          Clinic Intake System
        </Typography>

        <IconButton onClick={toggleMode} color="inherit">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mode}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex' }}
            >
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </motion.span>
          </AnimatePresence>
        </IconButton>

        {user && (
          <>
            <NotificationBell />
            <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
              <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)' }}>
                  {user.name?.[0]?.toUpperCase()}
                </Avatar>
              </motion.div>
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <Box sx={{ px: 2, py: 1 }}>
                <Typography fontWeight={600}>{user.name}</Typography>
                <Typography variant="caption" color="text.secondary" textTransform="capitalize">
                  {user.role}
                </Typography>
              </Box>
              <Divider />
              <MenuItem
                onClick={() => {
                  setAnchorEl(null);
                  navigate('/profile');
                }}
              >
                Profile
              </MenuItem>
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </Menu>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
