import { createTheme } from '@mui/material/styles';

export const luxuryTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0a0a0c', // Deep almost-black
      paper: '#121215', // Slightly lighter for cards
    },
    primary: {
      main: '#d4af37', // Subtle Gold
      light: '#f3e5ab',
      dark: '#aa8c2c',
      contrastText: '#0a0a0c',
    },
    secondary: {
      main: '#e0e0e0',
      dark: '#9e9e9e',
    },
    divider: 'rgba(212, 175, 55, 0.1)', // Very subtle gold divider
    text: {
      primary: '#f5f5f5',
      secondary: '#a0a0a5',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Helvetica Neue", Arial, sans-serif',
    h1: {
      fontFamily: '"Cinzel", serif',
      fontWeight: 500,
      letterSpacing: '0.05em',
    },
    h2: {
      fontFamily: '"Cinzel", serif',
      fontWeight: 500,
      letterSpacing: '0.04em',
    },
    h3: {
      fontFamily: '"Cinzel", serif',
      fontWeight: 500,
      letterSpacing: '0.03em',
    },
    h4: {
      fontFamily: '"Cinzel", serif',
      fontWeight: 500,
    },
    h5: {
      fontFamily: '"Cinzel", serif',
      fontWeight: 500,
    },
    h6: {
      fontFamily: '"Outfit", sans-serif',
      fontWeight: 400,
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
    },
    button: {
      fontFamily: '"Outfit", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '0.15em',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Outfit:wght@300;400;500&display=swap');
        
        body {
          background-color: #0a0a0c;
          overflow-x: hidden;
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0a0a0c;
        }
        ::-webkit-scrollbar-thumb {
          background: #1e1e24;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(212, 175, 55, 0.3);
        }
      `,
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          padding: '10px 24px',
          transition: 'all 0.3s ease-in-out',
        },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            background: 'linear-gradient(45deg, #aa8c2c 0%, #d4af37 100%)',
            border: 'none',
            '&:hover': {
              background: 'linear-gradient(45deg, #d4af37 0%, #f3e5ab 100%)',
              boxShadow: '0 4px 15px rgba(212, 175, 55, 0.4)',
            },
          },
        },
        {
          props: { variant: 'outlined', color: 'primary' },
          style: {
            borderColor: 'rgba(212, 175, 55, 0.5)',
            color: '#d4af37',
            '&:hover': {
              borderColor: '#d4af37',
              backgroundColor: 'rgba(212, 175, 55, 0.05)',
              boxShadow: '0 0 10px rgba(212, 175, 55, 0.2)',
            },
          },
        },
      ],
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
  },
});
