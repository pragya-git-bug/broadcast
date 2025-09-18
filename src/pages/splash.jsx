import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useNavigate } from 'react-router-dom';

const theme = createTheme({
  palette: {
    primary: { main: '#25d366', dark: '#128c7e' },
    background: { default: '#f5f7fa' },
  },
});

const Splash = () => {
  const navigate = useNavigate();

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
          textAlign: 'center',
          px: 2,
          background: 'linear-gradient(135deg, #e8f5e9 0%, #f5f7fa 100%)'
        }}
      >
        <Box sx={{
          width: 84,
          height: 84,
          bgcolor: 'primary.main',
          borderRadius: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 10px 25px rgba(18, 140, 126, 0.25)'
        }}>
          <WhatsAppIcon sx={{ color: 'white', fontSize: 44 }} />
        </Box>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, fontSize: { xs: '1.75rem', md: '2.25rem' } }}>
            WhatsApp Bulk API Tester
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
            Send single or bulk template messages with ease
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/broadcast')}
          >
            Get Started
          </Button>
        </Box>
        <Typography variant="caption" sx={{ mt: 4, color: 'text.secondary' }}>
          v22.0 • Fast2SMS integration enabled
        </Typography>
      </Box>
    </ThemeProvider>
  );
};

export default Splash;


