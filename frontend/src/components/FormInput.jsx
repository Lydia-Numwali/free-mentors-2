import React from 'react';
import { TextField } from '@mui/material';

export default function FormInput({ label, name, value, onChange, type = 'text', required = false, multiline = false, rows = 1, error, helperText, ...props }) {
  return (
    <TextField
      fullWidth
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      type={type}
      required={required}
      multiline={multiline}
      rows={rows}
      error={!!error}
      helperText={error || helperText}
      variant="outlined"
      sx={{ mb: 2 }}
      {...props}
    />
  );
}
