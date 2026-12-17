import { Drawer, List, ListItemIcon, ListItemText, Toolbar, useMediaQuery, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HistoryIcon from '@mui/icons-material/History';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PersonIcon from '@mui/icons-material/Person';
import GroupIcon from '@mui/icons-material/Group';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { ROLES } from '../../utils/constants.js';

const DRAWER_WIDTH = 240;

const NAV_ITEMS = {
  [ROLES.PATIENT]: [
    { label: 'Dashboard', path: '/patient/dashboard', icon: <DashboardIcon /> },
    { label: 'Book Appointment', path: '/patient/book-appointment', icon: <EventAvailableIcon /> },
    { label: 'Appointment History', path: '/patient/appointments', icon: <HistoryIcon /> },
    { label: 'Profile', path: '/profile', icon: <PersonIcon /> },
  ],
  [ROLES.RECEPTIONIST]: [
    { label: 'Dashboard', path: '/reception/dashboard', icon: <DashboardIcon /> },
    { label: 'Manage Appointments', path: '/reception/appointments', icon: <ListAltIcon /> },
    { label: 'Profile', path: '/profile', icon: <PersonIcon /> },
  ],
  [ROLES.DOCTOR]: [
    { label: 'Dashboard', path: '/doctor/dashboard', icon: <DashboardIcon /> },
    { label: 'Profile', path: '/profile', icon: <PersonIcon /> },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon /> },
    { label: 'Manage Users', path: '/admin/users', icon: <GroupIcon /> },
    { label: 'Manage Appointments', path: '/reception/appointments', icon: <AssignmentIcon /> },
    { label: 'Profile', path: '/profile', icon: <PersonIcon /> },
  ],
};

const Sidebar = ({ role, open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width:900px)');
  const items = NAV_ITEMS[role] || [];

  const content = (
    <>
      <Toolbar />
      <List sx={{ px: 1.25, pt: 1 }}>
        {items.map((item, i) => {
          const selected = location.pathname === item.path;
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Box
                component="button"
                onClick={() => {
                  navigate(item.path);
                  if (isMobile) onClose();
                }}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  gap: 1.5,
                  px: 1.75,
                  py: 1.1,
                  mb: 0.5,
                  border: 'none',
                  borderRadius: 2.5,
                  cursor: 'pointer',
                  background: 'transparent',
                  color: selected ? 'primary.contrastText' : 'text.primary',
                  font: 'inherit',
                  textAlign: 'left',
                  transition: 'color 0.2s ease',
                  '&:hover': !selected
                    ? { bgcolor: 'action.hover' }
                    : undefined,
                }}
              >
                {selected && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 12,
                      backgroundImage: 'linear-gradient(135deg, #1976D2, #00897B)',
                      boxShadow: '0 6px 16px rgba(21,101,192,0.30)',
                      zIndex: 0,
                    }}
                  />
                )}
                <ListItemIcon
                  sx={{
                    minWidth: 32,
                    color: 'inherit',
                    position: 'relative',
                    zIndex: 1,
                    display: 'flex',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: selected ? 700 : 500, fontSize: '0.92rem' }}
                  sx={{ position: 'relative', zIndex: 1, m: 0 }}
                />
              </Box>
            </motion.div>
          );
        })}
      </List>
    </>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? open : true}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
      }}
    >
      {content}
    </Drawer>
  );
};

export default Sidebar;
export { DRAWER_WIDTH };
