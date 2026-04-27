import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Container, Typography, Button, Grid, Card, CardContent, Avatar } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import GroupsIcon from '@mui/icons-material/Groups';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import HandshakeIcon from '@mui/icons-material/Handshake';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import VerifiedIcon from '@mui/icons-material/Verified';

const features = [
  { icon: <GroupsIcon sx={{ fontSize: 40 }} />, title: 'Connect with Experts', desc: 'Access a network of accomplished professionals across various industries.' },
  { icon: <TrendingUpIcon sx={{ fontSize: 40 }} />, title: 'Accelerate Growth', desc: 'Get personalized guidance to fast-track your career and skill development.' },
  { icon: <HandshakeIcon sx={{ fontSize: 40 }} />, title: '100% Free', desc: 'All mentorship sessions are completely free — no hidden costs.' },
];

const stats = [
  { number: '500+', label: 'Active Mentors' },
  { number: '2,000+', label: 'Sessions Completed' },
  { number: '50+', label: 'Industries Covered' },
  { number: '95%', label: 'Satisfaction Rate' },
];

export default function Landing() {
  return (
    <Box>
      {/* Hero Section */}
      <Box sx={{
        background: 'linear-gradient(135deg, #0D7377 0%, #14A3A8 40%, #1A1A2E 100%)',
        color: 'white', py: { xs: 10, md: 16 }, position: 'relative', overflow: 'hidden',
      }}>
        <Box sx={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />
        <Box sx={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'rgba(242,161,84,0.08)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.7)', letterSpacing: 3, mb: 2, display: 'block' }}>
                EMPOWERING THE NEXT GENERATION
              </Typography>
              <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' }, mb: 3, lineHeight: 1.1 }}>
                Find Your Mentor,{' '}
                <Box component="span" sx={{ background: 'linear-gradient(90deg, #F2A154, #F5B97A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Shape Your Future
                </Box>
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.85, mb: 4, maxWidth: 520, lineHeight: 1.6 }}>
                Connect with accomplished professionals who volunteer their time to help you grow. Free guidance, real impact.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button component={Link} to="/signup" variant="contained" size="large"
                  sx={{ px: 4, py: 1.5, fontSize: '1.1rem', background: 'linear-gradient(135deg, #F2A154, #D98A3F)', '&:hover': { background: 'linear-gradient(135deg, #D98A3F, #C07530)', boxShadow: '0 8px 25px rgba(242,161,84,0.4)' } }}>
                  Get Started — It's Free
                </Button>
                <Button component={Link} to="/mentors" variant="outlined" size="large"
                  sx={{ px: 4, py: 1.5, fontSize: '1.1rem', borderColor: 'rgba(255,255,255,0.4)', color: 'white', '&:hover': { borderColor: 'white', bgcolor: 'rgba(255,255,255,0.08)' } }}>
                  Browse Mentors
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center' }}>
              <Box sx={{ position: 'relative' }}>
                <Box sx={{ width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid rgba(255,255,255,0.1)' }}>
                  <SchoolIcon sx={{ fontSize: 160, opacity: 0.3 }} />
                </Box>
                <Avatar sx={{ position: 'absolute', top: 20, right: 0, width: 56, height: 56, bgcolor: 'secondary.main', boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }}>
                  <RocketLaunchIcon />
                </Avatar>
                <Avatar sx={{ position: 'absolute', bottom: 20, left: 0, width: 56, height: 56, bgcolor: 'secondary.main', boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }}>
                  <VerifiedIcon />
                </Avatar>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats */}
      <Box sx={{ bgcolor: 'white', py: 5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Grid container spacing={3} justifyContent="center">
            {stats.map((s) => (
              <Grid item xs={6} md={3} key={s.label} sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color="primary" fontWeight={800}>{s.number}</Typography>
                <Typography variant="body2" color="text.secondary">{s.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Features */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Typography variant="h2" textAlign="center" sx={{ mb: 2 }}>
          Why Free Mentors?
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 6, maxWidth: 600, mx: 'auto' }}>
          We believe everyone deserves access to quality mentorship, regardless of their background or financial situation.
        </Typography>
        <Grid container spacing={4}>
          {features.map((f) => (
            <Grid item xs={12} md={4} key={f.title}>
              <Card sx={{ textAlign: 'center', p: 2, height: '100%' }}>
                <CardContent>
                  <Avatar sx={{ width: 72, height: 72, mx: 'auto', mb: 2, bgcolor: 'primary.light', color: 'white' }}>
                    {f.icon}
                  </Avatar>
                  <Typography variant="h5" sx={{ mb: 1 }}>{f.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA */}
      <Box sx={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #0D7377 100%)', py: { xs: 8, md: 10 }, textAlign: 'center', color: 'white' }}>
        <Container maxWidth="sm">
          <Typography variant="h3" sx={{ mb: 2 }}>Ready to Begin?</Typography>
          <Typography variant="body1" sx={{ mb: 4, opacity: 0.8 }}>
            Join thousands of young professionals already benefiting from free mentorship.
          </Typography>
          <Button component={Link} to="/signup" variant="contained" size="large"
            sx={{ px: 5, py: 1.5, fontSize: '1.1rem', background: 'linear-gradient(135deg, #F2A154, #D98A3F)', '&:hover': { background: 'linear-gradient(135deg, #D98A3F, #C07530)' } }}>
            Sign Up Now
          </Button>
        </Container>
      </Box>
    </Box>
  );
}
