import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation } from '@apollo/client';
import { Box, Container, Typography, Button, Paper, Alert, Snackbar, Grid } from '@mui/material';
import FormInput from '../components/FormInput';
import { CREATE_USER_ACCOUNT } from '../graphql/mutations';
import { setLoading, loginSuccess, loginFailure } from '../store/authSlice';

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
    address: '', bio: '', occupation: '', expertise: '',
  });
  const [errors, setErrors] = useState({});
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [signupMutation] = useMutation(CREATE_USER_ACCOUNT);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    dispatch(setLoading());
    try {
      const { data } = await signupMutation({
        variables: {
          input: {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            password: form.password,
            address: form.address,
            bio: form.bio,
            occupation: form.occupation,
            expertise: form.expertise,
          },
        },
      });
      const result = data.createUserAccount;
      if (result.success) {
        dispatch(loginSuccess({ user: result.user, token: result.token }));
        setSnackbar({ open: true, message: 'Account created successfully!', severity: 'success' });
        setTimeout(() => navigate('/dashboard/user'), 800);
      } else {
        dispatch(loginFailure(result.message));
        setSnackbar({ open: true, message: result.message, severity: 'error' });
      }
    } catch (err) {
      dispatch(loginFailure(err.message));
      setSnackbar({ open: true, message: 'Signup failed. Please try again.', severity: 'error' });
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Paper elevation={0} sx={{ p: { xs: 3, md: 5 }, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" sx={{ mb: 1 }}>Create Your Account</Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Join Free Mentors and start your mentorship journey
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormInput label="First Name" name="firstName" value={form.firstName} onChange={handleChange} required error={errors.firstName} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInput label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} required error={errors.lastName} />
            </Grid>
            <Grid item xs={12}>
              <FormInput label="Email" name="email" value={form.email} onChange={handleChange} type="email" required error={errors.email} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInput label="Password" name="password" value={form.password} onChange={handleChange} type="password" required error={errors.password} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInput label="Confirm Password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} type="password" required error={errors.confirmPassword} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInput label="Occupation" name="occupation" value={form.occupation} onChange={handleChange} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormInput label="Address" name="address" value={form.address} onChange={handleChange} />
            </Grid>
            <Grid item xs={12}>
              <FormInput label="Expertise (comma separated)" name="expertise" value={form.expertise} onChange={handleChange} helperText="e.g. Python, React, Machine Learning" />
            </Grid>
            <Grid item xs={12}>
              <FormInput label="Bio" name="bio" value={form.bio} onChange={handleChange} multiline rows={3} helperText="Tell us about yourself" />
            </Grid>
          </Grid>
          <Button type="submit" variant="contained" fullWidth size="large" disabled={loading} sx={{ mt: 2, mb: 2 }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </Box>

        <Typography variant="body2" textAlign="center" color="text.secondary">
          Already have an account?{' '}
          <Typography component={Link} to="/login" variant="body2" color="primary" sx={{ textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Typography>
        </Typography>
      </Paper>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Container>
  );
}
