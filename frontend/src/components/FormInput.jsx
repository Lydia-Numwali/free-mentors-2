import React, { useState } from 'react';
import { TextField, IconButton, InputAdornment } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

export default function FormInput({ label, name, value, onChange, type = 'text', required = false, multiline = false, rows = 1, error, helperText, ...props }) {
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordField = type === 'password';
  const inputType = isPasswordField && showPassword ? 'text' : type;

  return (
    <TextField
      fullWidth
      label={label}
      name={name}
      value={value}
      onChange={onChange}
      type={inputType}
      required={required}
      multiline={multiline}
      rows={rows}
      error={!!error}
      helperText={error || helperText}
      variant="outlined"
      sx={{ mb: 2 }}
      InputProps={isPasswordField ? {
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={() => setShowPassword(!showPassword)}
              edge="end"
              aria-label="toggle password visibility"
            >
              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
            </IconButton>
          </InputAdornment>
        ),
      } : undefined}
      {...props}
    />
  );
}
