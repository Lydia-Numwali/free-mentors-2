import React from 'react';
import { useQuery } from '@apollo/client';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Typography, Box, Grid, Paper, Avatar, Card, CardContent, Chip,
  Button, Divider, List, ListItem, ListItemAvatar, ListItemText,
} from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import StarIcon from '@mui/icons-material/Star';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PersonIcon from '@mui/icons-material/Person';
import LoadingState from '../components/LoadingState';
import { GET_MENTOR_SESSION_REQUESTS } from '../graphql/queries';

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

export default function MentorOverview() {
  const { user } = useSelector((state) => state.auth);
  const { data, loading } = useQuery(GET_MENTOR_SESSION_REQUESTS);

  const sessions = data?.mentorSessionRequests || [];
  const pending = sessions.filter(s => s.status === 'PENDING').length;
  const accepted = sessions.filter(s => s.status === 'ACCEPTED').length;

  if (loading) return <LoadingState message="Loading dashboard..." />;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's an overview of your mentorship activity
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'info.light', color: 'info.main', width: 56, height: 56 }}>
                <StarIcon />
              </Avatar>
              <Box>
                <Typography variant="h4" fontWeight={700}>4.8</Typography>
                <Typography variant="body2" color="text.secondary">Avg Rating</Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<EventNoteIcon />}
            title="Total Requests"
            value={sessions.length}
            color="primary"
            trend={sessions.length > 0 ? `${sessions.length} total` : null}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PendingIcon />}
            title="Pending"
            value={pending}
            color="warning"
            trend={pending > 0 ? "Needs attention" : null}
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
      </Grid>

      <Grid container spacing={3}>
        {/* Pending Requests */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Pending Requests
              </Typography>
              {pending > 0 ? (
                <List sx={{ p: 0 }}>
                  {sessions.filter(s => s.status === 'PENDING').slice(0, 4).map((session) => (
                    <ListItem key={session.id} sx={{ px: 0, py: 1 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'warning.light' }}>
                          {session.mentee.firstName?.[0]}{session.mentee.lastName?.[0]}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={`${session.mentee.firstName} ${session.mentee.lastName}`}
                        secondary={session.mentee.occupation || session.mentee.email}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <CheckCircleIcon sx={{ fontSize: 48, color: 'success.light', mb: 1 }} />
                  <Typography variant="body2" color="text.secondary">
                    All caught up!
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    No pending requests
                  </Typography>
                </Box>
              )}
              {pending > 0 && (
                <Button
                  fullWidth
                  variant="outlined"
                  component={Link}
                  to="/dashboard/mentor/requests"
                  sx={{ mt: 2 }}
                >
                  View All Requests
                </Button>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Impact Stats */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Your Impact
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">Mentees Helped</Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={600}>{accepted}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">Sessions Completed</Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={600}>{accepted}</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <StarIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">Reviews Received</Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={600}>12</Typography>
                </Box>
                <Divider />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TrendingUpIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">Response Rate</Typography>
                  </Box>
                  <Typography variant="h6" fontWeight={600}>95%</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Mentor Tips */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Mentor Resources
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<EventNoteIcon />}
                  component={Link}
                  to="/dashboard/mentor/requests"
                >
                  Manage Requests
                </Button>
                <Divider />
                <Box>
                  <Typography variant="body2" fontWeight={600} sx={{ mb: 1 }}>
                    Best Practices
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    • Respond to requests within 24 hours
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    • Set clear expectations for sessions
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    • Provide actionable feedback
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    • Follow up after sessions
                  </Typography>
                </Box>
                <Divider />
                <Box sx={{ bgcolor: 'success.light', p: 2, borderRadius: 2 }}>
                  <Typography variant="body2" fontWeight={600} color="success.dark" sx={{ mb: 0.5 }}>
                    🎉 Great Job!
                  </Typography>
                  <Typography variant="caption" color="success.dark">
                    You're making a real difference in people's lives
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
