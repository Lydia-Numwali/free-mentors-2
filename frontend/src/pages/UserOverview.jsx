import React from 'react';
import { useQuery } from '@apollo/client';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Typography, Box, Grid, Paper, Avatar, Card, CardContent, Chip,
  LinearProgress, Button, Divider,
} from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import CancelIcon from '@mui/icons-material/Cancel';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SearchIcon from '@mui/icons-material/Search';
import LoadingState from '../components/LoadingState';
import { GET_MY_SESSIONS } from '../graphql/queries';

function StatCard({ icon, title, value, color, trend }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: trend ? 2 : 0 }}>
        <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.main`, width: 56, height: 56 }}>
          {icon}
        </Avatar>
        <Box>
          <Typography variant="h4" fontWeight={700}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{title}</Typography>
        </Box>
      </Box>
      {trend && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main' }} />
          <Typography variant="caption" color="success.main">{trend}</Typography>
        </Box>
      )}
    </Paper>
  );
}

export default function UserOverview() {
  const { user } = useSelector((state) => state.auth);
  const { data, loading } = useQuery(GET_MY_SESSIONS);

  const sessions = data?.myMentorshipSessions || [];
  const pending = sessions.filter(s => s.status === 'PENDING').length;
  const accepted = sessions.filter(s => s.status === 'ACCEPTED').length;
  const rejected = sessions.filter(s => s.status === 'REJECTED').length;

  const profileCompletion = 75;
  const hasOccupation = user?.occupation && user.occupation.trim() !== '';
  const hasExpertise = user?.expertise && user.expertise.trim() !== '';
  const hasBio = user?.bio && user.bio.trim() !== '';

  if (loading) return <LoadingState message="Loading dashboard..." />;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's an overview of your mentorship journey
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<EventNoteIcon />}
            title="Total Requests"
            value={sessions.length}
            color="primary"
            trend={sessions.length > 0 ? `${sessions.length} sessions` : null}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PendingIcon />}
            title="Pending"
            value={pending}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<CheckCircleIcon />}
            title="Accepted"
            value={accepted}
            color="success"
            trend={accepted > 0 ? `${accepted} active` : null}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<CancelIcon />}
            title="Rejected"
            value={rejected}
            color="error"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Profile Completion */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Profile Completion
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">Complete your profile</Typography>
                  <Typography variant="body2" fontWeight={600}>{profileCompletion}%</Typography>
                </Box>
                <LinearProgress variant="determinate" value={profileCompletion} sx={{ height: 8, borderRadius: 4 }} />
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Chip label="✓ Basic Info" size="small" color="success" />
                <Chip 
                  label={hasOccupation ? "✓ Occupation" : "Add Occupation"} 
                  size="small" 
                  color={hasOccupation ? "success" : "default"}
                  variant={hasOccupation ? "filled" : "outlined"}
                />
                <Chip 
                  label={hasExpertise ? "✓ Expertise" : "Add Expertise"} 
                  size="small" 
                  color={hasExpertise ? "success" : "default"}
                  variant={hasExpertise ? "filled" : "outlined"}
                />
                <Chip 
                  label={hasBio ? "✓ Bio" : "Add Bio"} 
                  size="small" 
                  color={hasBio ? "success" : "default"}
                  variant={hasBio ? "filled" : "outlined"}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Recent Activity
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {sessions.slice(0, 4).map((session) => (
                  <Box key={session.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight={500}>
                        {session.mentor.firstName} {session.mentor.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {session.mentor.occupation || 'Mentor'}
                      </Typography>
                    </Box>
                    <Chip
                      label={session.status}
                      size="small"
                      color={
                        session.status === 'ACCEPTED' ? 'success' :
                        session.status === 'PENDING' ? 'warning' : 'error'
                      }
                    />
                  </Box>
                ))}
                {sessions.length === 0 && (
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <SearchIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No activity yet
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Start by requesting a session!
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<SearchIcon />}
                  component={Link}
                  to="/mentors"
                >
                  Find a Mentor
                </Button>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<EventNoteIcon />}
                  component={Link}
                  to="/dashboard/user/sessions"
                >
                  View My Sessions
                </Button>
                <Divider sx={{ my: 1 }} />
                <Box>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                    Tips for Success
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    • Be clear about your goals when requesting sessions
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    • Complete your profile to attract mentors
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    • Leave reviews after completed sessions
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
