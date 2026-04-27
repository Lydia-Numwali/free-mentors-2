import React from 'react';
import { Chip } from '@mui/material';

const statusConfig = {
  PENDING: { color: 'warning', label: 'Pending' },
  ACCEPTED: { color: 'success', label: 'Accepted' },
  REJECTED: { color: 'error', label: 'Rejected' },
  USER: { color: 'default', label: 'User' },
  MENTOR: { color: 'primary', label: 'Mentor' },
  ADMIN: { color: 'secondary', label: 'Admin' },
};

export default function StatusChip({ status, size = 'small', ...props }) {
  const config = statusConfig[status] || { color: 'default', label: status };
  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      sx={{ fontWeight: 600, letterSpacing: 0.5 }}
      {...props}
    />
  );
}
