import { createTheme } from '@mui/material/styles';

// Professional medical UI: blue + teal, with a matching dark variant.
export const getAppTheme = (mode) => {
  const isLight = mode === 'light';

  const theme = createTheme({
    palette: {
      mode,
      primary: { main: '#1565C0', light: '#5E92F3', dark: '#0D47A1', contrastText: '#fff' },
      secondary: { main: '#00897B', light: '#4EBAAA', dark: '#005B4F', contrastText: '#fff' },
      background: isLight
        ? { default: '#F4F7FB', paper: '#FFFFFF' }
        : { default: '#0A0F1C', paper: '#111A2B' },
      divider: isLight ? 'rgba(15, 32, 65, 0.09)' : 'rgba(255, 255, 255, 0.08)',
      error: { main: '#D32F2F' },
      warning: { main: '#ED6C02' },
      success: { main: '#2E7D32' },
      info: { main: '#0288D1' },
      text: isLight
        ? { primary: '#152238', secondary: '#5B6B85' }
        : { primary: '#EAF0FA', secondary: '#9AACC7' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: ['Inter', 'Roboto', 'Segoe UI', 'sans-serif'].join(','),
      h1: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
      h2: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 800, letterSpacing: '-0.015em' },
      h4: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
      h5: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 700 },
      h6: { fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 600 },
      button: { fontWeight: 600 },
    },
    shadows: [
      'none',
      '0 1px 2px rgba(15, 32, 65, 0.06)',
      '0 2px 6px rgba(15, 32, 65, 0.07)',
      '0 4px 10px rgba(15, 32, 65, 0.08)',
      '0 6px 14px rgba(15, 32, 65, 0.09)',
      '0 8px 18px rgba(15, 32, 65, 0.10)',
      '0 10px 22px rgba(15, 32, 65, 0.10)',
      '0 12px 26px rgba(15, 32, 65, 0.11)',
      '0 14px 30px rgba(15, 32, 65, 0.12)',
      '0 16px 34px rgba(15, 32, 65, 0.12)',
      '0 18px 38px rgba(15, 32, 65, 0.13)',
      '0 20px 42px rgba(15, 32, 65, 0.13)',
      '0 22px 46px rgba(15, 32, 65, 0.14)',
      '0 24px 50px rgba(15, 32, 65, 0.14)',
      '0 26px 54px rgba(15, 32, 65, 0.15)',
      '0 28px 58px rgba(15, 32, 65, 0.15)',
      '0 30px 62px rgba(15, 32, 65, 0.16)',
      '0 32px 66px rgba(15, 32, 65, 0.16)',
      '0 34px 70px rgba(15, 32, 65, 0.17)',
      '0 36px 74px rgba(15, 32, 65, 0.17)',
      '0 38px 78px rgba(15, 32, 65, 0.18)',
      '0 40px 82px rgba(15, 32, 65, 0.18)',
      '0 42px 86px rgba(15, 32, 65, 0.19)',
      '0 44px 90px rgba(15, 32, 65, 0.19)',
      '0 46px 94px rgba(15, 32, 65, 0.20)',
    ],
    transitions: {
      easing: {
        easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
        easeOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
        easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
        sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            transition: 'background-color 0.25s ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          outlined: {
            borderColor: isLight ? 'rgba(15, 32, 65, 0.09)' : 'rgba(255, 255, 255, 0.08)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 10,
            transition: 'transform 0.18s cubic-bezier(0.16,1,0.3,1), box-shadow 0.18s ease, background-color 0.18s ease',
          },
          containedPrimary: {
            backgroundImage: 'linear-gradient(135deg, #1976D2 0%, #0D47A1 100%)',
            boxShadow: '0 4px 14px rgba(21, 101, 192, 0.30)',
            '&:hover': {
              backgroundImage: 'linear-gradient(135deg, #1E88E5 0%, #1565C0 100%)',
              boxShadow: '0 8px 20px rgba(21, 101, 192, 0.38)',
              transform: 'translateY(-1px)',
            },
            '&:active': { transform: 'translateY(0)' },
          },
          outlined: {
            '&:hover': { transform: 'translateY(-1px)' },
          },
          sizeLarge: { paddingTop: 10, paddingBottom: 10, fontSize: '0.98rem' },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            transition: 'transform 0.22s cubic-bezier(0.16,1,0.3,1), box-shadow 0.22s ease, border-color 0.22s ease',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.18s ease, transform 0.18s ease',
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 8 },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: 'box-shadow 0.18s ease, border-color 0.18s ease',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.15s ease',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `1px solid ${isLight ? 'rgba(15, 32, 65, 0.08)' : 'rgba(255, 255, 255, 0.06)'}`,
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.18s ease, color 0.18s ease, transform 0.18s ease',
          },
        },
      },
    },
  });

  return theme;
};
