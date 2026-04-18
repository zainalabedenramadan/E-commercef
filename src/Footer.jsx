// 

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// نفس ثيم RTL للاتساق
const theme = createTheme({
  direction: 'rtl',
  typography: {
    fontFamily: 'Arial, sans-serif',
  },
});

function Footer() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        component="footer"
        sx={{
          py: 2,
          mt: 'auto',
          backgroundColor: (theme) => theme.palette.grey[200],
          textAlign: 'center',
          direction: 'rtl',
          fontWeight: 'medium',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          &copy; {new Date().getFullYear()} جميع الحقوق محفوظة
        </Typography>
      </Box>
    </ThemeProvider>
  );
}

export default Footer;
