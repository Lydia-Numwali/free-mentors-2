import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  AppBar, Toolbar, Typography, Button, Box, Container, IconButton,
  Drawer, List, ListItem, ListItemText, useMediaQuery, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SchoolIcon from '@mui/icons-material/School';
import { logout } from '../store/authSlice';

function Navbar() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const getDashPath = () => {
    if (!user) return '/dashboard';
    if (user.role === 'ADMIN') return '/dashboard/admin';
    if (user.role === 'MENTOR') return '/dashboard/mentor';
    return '/dashboard/user';
  };

  const navLinks = [
    { label: 'Mentors', path: '/mentors' },
    ...(isAuthenticated ? [{ label: 'Dashboard', path: getDashPath() }] : []),
  ];

  return (
    <AppBar position="sticky" sx={{ bgcolor: 'white', color: 'text.primary' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
          <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
            <SchoolIcon sx={{ color: 'primary.main', fontSize: 32, mr: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 800, background: 'linear-gradient(135deg, #0D7377, #14A3A8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Free Mentors
            </Typography>
          </Box>

          {isMobile ? (
            <>
              <IconButton onClick={() => setDrawerOpen(true)}><MenuIcon /></IconButton>
              <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                <Box sx={{ width: 260, pt: 2 }}>
                  <List>
                    {navLinks.map((l) => (
                      <ListItem key={l.path} component={Link} to={l.path} onClick={() => setDrawerOpen(false)} sx={{ cursor: 'pointer' }}>
                        <ListItemText primary={l.label} />
                      </ListItem>
                    ))}
                    {isAuthenticated ? (
                      <ListItem onClick={() => { handleLogout(); setDrawerOpen(false); }} sx={{ cursor: 'pointer' }}>
                        <ListItemText primary="Logout" />
                      </ListItem>
                    ) : (
                      <>
                        <ListItem component={Link} to="/login" onClick={() => setDrawerOpen(false)} sx={{ cursor: 'pointer' }}>
                          <ListItemText primary="Sign In" />
                        </ListItem>
                        <ListItem component={Link} to="/signup" onClick={() => setDrawerOpen(false)} sx={{ cursor: 'pointer' }}>
                          <ListItemText primary="Sign Up" />
                        </ListItem>
                      </>
                    )}
                  </List>
                </Box>
              </Drawer>
            </>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {navLinks.map((l) => (
                <Button key={l.path} component={Link} to={l.path} color="inherit" sx={{ fontWeight: 500 }}>
                  {l.label}
                </Button>
              ))}
              {isAuthenticated ? (
                <Button variant="outlined" color="primary" onClick={handleLogout} sx={{ ml: 1 }}>
                  Logout
                </Button>
              ) : (
                <>
                  <Button component={Link} to="/login" color="inherit" sx={{ fontWeight: 500 }}>Sign In</Button>
                  <Button component={Link} to="/signup" variant="contained">Sign Up</Button>
                </>
              )}
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default function PublicLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      {/* Footer */}
      <Box component="footer" sx={{ py: 4, px: 2, bgcolor: '#1A1A2E', color: 'white', textAlign: 'center' }}>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          © {new Date().getFullYear()} Free Mentors. Empowering the next generation through mentorship.
        </Typography>
      </Box>
    </Box>
  );
}
