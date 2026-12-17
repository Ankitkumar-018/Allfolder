import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useAuth from '../hooks/useAuth';

const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/habits', label: 'Habits', icon: '✅' },
  { path: '/challenges', label: 'Challenges', icon: '🏆' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const avatarLetter = user?.name?.[0]?.toUpperCase() || '?';
  const isActive = (path) => location.pathname === path;

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{
        ...styles.nav,
        background: scrolled ? 'rgba(15, 15, 26, 0.95)' : 'rgba(15, 15, 26, 0.7)',
        boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.4)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(99,102,241,0.2)' : '1px solid rgba(255,255,255,0.05)',
      }}
    >
      <div style={styles.inner}>
        {/* Logo */}
        <Link to="/dashboard" style={styles.logo}>
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{ fontSize: '24px' }}
          >
            🎯
          </motion.span>
          <span style={styles.logoText}>HabitTracker</span>
        </Link>

        {/* Nav Links */}
        <div style={styles.links}>
          {NAV_LINKS.map((link) => (
            <Link key={link.path} to={link.path} style={styles.linkWrapper}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{ ...styles.link, ...(isActive(link.path) ? styles.activeLink : {}) }}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* User Section */}
        <div style={styles.userSection}>
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={styles.streakBadge}
          >
            🔥 Keep going!
          </motion.div>

          <div style={{ position: 'relative' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowDropdown(!showDropdown)}
              style={styles.avatarBtn}
            >
              <div style={styles.avatar}>{avatarLetter}</div>
              <span style={styles.userName}>{user?.name?.split(' ')[0]}</span>
              <span style={{ color: '#64748b', fontSize: '12px' }}>▾</span>
            </motion.button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  style={styles.dropdown}
                  onMouseLeave={() => setShowDropdown(false)}
                >
                  <div style={styles.dropdownHeader}>
                    <div style={styles.dropdownAvatar}>{avatarLetter}</div>
                    <div>
                      <div style={styles.dropdownName}>{user?.name}</div>
                      <div style={styles.dropdownEmail}>{user?.email}</div>
                    </div>
                  </div>
                  <div style={styles.dropdownDivider} />
                  {NAV_LINKS.map((link) => (
                    <Link key={link.path} to={link.path} style={styles.dropdownItem} onClick={() => setShowDropdown(false)}>
                      {link.icon} {link.label}
                    </Link>
                  ))}
                  <div style={styles.dropdownDivider} />
                  <button onClick={handleLogout} style={styles.logoutItem}>
                    🚪 Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

const styles = {
  nav: {
    position: 'sticky', top: 0, zIndex: 1000,
    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
    transition: 'all 0.3s ease',
  },
  inner: {
    maxWidth: '1200px', margin: '0 auto', padding: '0 24px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' },
  logoText: {
    fontSize: '18px', fontWeight: 900, fontFamily: 'Poppins, sans-serif',
    background: 'linear-gradient(135deg, #818cf8, #a855f7)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  links: { display: 'flex', gap: '4px' },
  linkWrapper: { textDecoration: 'none' },
  link: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '8px 14px', borderRadius: '10px',
    color: '#94a3b8', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
  },
  activeLink: { color: '#f1f5f9', background: 'rgba(99,102,241,0.2)' },
  userSection: { display: 'flex', alignItems: 'center', gap: '12px' },
  streakBadge: {
    background: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(239,68,68,0.2))',
    border: '1px solid rgba(245,158,11,0.3)', color: '#fbbf24',
    padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700,
  },
  avatarBtn: {
    display: 'flex', alignItems: 'center', gap: '8px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px', padding: '6px 12px 6px 6px', cursor: 'pointer',
  },
  avatar: {
    width: '32px', height: '32px', borderRadius: '8px',
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontSize: '14px', fontWeight: 800,
  },
  userName: { color: '#e2e8f0', fontSize: '13px', fontWeight: 600 },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 10px)', right: 0, minWidth: '220px',
    background: 'rgba(26, 26, 46, 0.98)', backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px',
    padding: '8px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', zIndex: 100,
  },
  dropdownHeader: { display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px' },
  dropdownAvatar: {
    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontSize: '16px', fontWeight: 800,
  },
  dropdownName: { fontSize: '14px', fontWeight: 700, color: '#f1f5f9' },
  dropdownEmail: { fontSize: '11px', color: '#64748b', marginTop: '2px' },
  dropdownDivider: { height: '1px', background: 'rgba(255,255,255,0.07)', margin: '6px 0' },
  dropdownItem: {
    display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 12px',
    borderRadius: '10px', color: '#94a3b8', textDecoration: 'none',
    fontSize: '13px', fontWeight: 500,
  },
  logoutItem: {
    display: 'flex', alignItems: 'center', gap: '8px', width: '100%',
    padding: '9px 12px', borderRadius: '10px', background: 'none', border: 'none',
    color: '#f87171', fontSize: '13px', fontWeight: 600, cursor: 'pointer', textAlign: 'left',
  },
};

export default Navbar;
