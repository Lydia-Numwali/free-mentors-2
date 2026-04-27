import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation } from '@apollo/client';
import { Box, Container, Typography, Button, Paper, Alert, Snackbar } from '@mui/material';
import FormInput from '../components/FormInput';
import { LOGIN_USER } from '../graphql/mutations';
import { setLoading, loginSuccess, loginFailure } from '../store/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);
  const redirectTo = location.state?.from || null;
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [loginMutation] = useMutation(LOGIN_USER);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    dispatch(setLoading());
    try {
      const { data } = await loginMutation({ variables: { email: form.email, password: form.password } });
      const result = data.loginUser;
      if (result.success) {
        dispatch(loginSuccess({ user: result.user, token: result.token }));
        setSnackbar({ open: true, message: 'Login successful!', severity: 'success' });
        const role = result.user.role;
        setTimeout(() => {
          if (redirectTo) {
            navigate(redirectTo);
          } else if (role === 'ADMIN') navigate('/dashboard/admin');
          else if (role === 'MENTOR') navigate('/dashboard/mentor');
          else navigate('/dashboard/user');
        }, 500);
      } else {
        dispatch(loginFailure(result.message));
        setSnackbar({ open: true, message: result.message, severity: 'error' });
      }
    } catch (err) {
      dispatch(loginFailure(err.message));
      setSnackbar({ open: true, message: 'Login failed. Please try again.', severity: 'error' });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" sx={{ mb: 1 }}>Welcome Back</Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Sign in to continue to Free Mentors
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <FormInput label="Email" name="email" value={form.email} onChange={handleChange} type="email" required error={errors.email} />
          <FormInput label="Password" name="password" value={form.password} onChange={handleChange} type="password" required error={errors.password} />
          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 1, mb: 2 }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </Box>

        <Typography variant="body2" textAlign="center" color="text.secondary">
          Don't have an account?{' '}
          <Typography component={Link} to="/signup" variant="body2" color="primary" sx={{ textDecoration: 'none', fontWeight: 600 }}>
            Sign Up
          </Typography>
        </Typography>
      </Paper>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Container>
  );
}
