import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
      <CircularProgress size={48} sx={{ mb: 2, color: 'primary.main' }} />
      <Typography variant="body1" color="text.secondary">{message}</Typography>
    </Box>
  );
}
