import React from 'react';
import { useQuery } from '@apollo/client';
import {
  Typography, Box, Grid, Paper, Avatar, Card, CardContent,
  List, ListItem, ListItemAvatar, ListItemText, Chip,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import EventNoteIcon from '@mui/icons-material/EventNote';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LoadingState from '../components/LoadingState';
import PieChart from '../components/PieChart';
import { GET_ALL_USERS } from '../graphql/queries';

function StatCard({ icon, title, value, color, trend }) {
  return (
    <Paper sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.main`, width: 56, height: 56 }}>
          {icon}
        </Avatar>
        <Box sx={{ flex: 1 }}>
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

export default function AdminOverview() {
  const { data, loading } = useQuery(GET_ALL_USERS);

  const users = data?.allUsers || [];
  const recentUsers = users.slice(0, 5);

  const userCount = users.filter(u => u.role === 'USER').length;
  const mentorCount = users.filter(u => u.role === 'MENTOR').length;
  const adminCount = users.filter(u => u.role === 'ADMIN').length;

  const roleDistribution = [
    { label: 'Users', value: userCount, color: '#2196f3' },
    { label: 'Mentors', value: mentorCount, color: '#4caf50' },
    { label: 'Admins', value: adminCount, color: '#ff9800' },
  ];

  if (loading) return <LoadingState message="Loading dashboard..." />;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>Admin Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Overview of platform statistics and recent activity
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PeopleIcon />}
            title="Total Users"
            value={users.length}
            color="primary"
            trend="+12% this month"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<SchoolIcon />}
            title="Mentors"
            value={users.filter(u => u.role === 'MENTOR').length}
            color="success"
            trend="+5 new"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PersonIcon />}
            title="Regular Users"
            value={users.filter(u => u.role === 'USER').length}
            color="info"
            trend="+8% growth"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<EventNoteIcon />}
            title="Active Sessions"
            value="24"
            color="warning"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Users */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Recent Users
              </Typography>
              <List>
                {recentUsers.map((user) => (
                  <ListItem key={user.id} sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.light' }}>
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`${user.firstName} ${user.lastName}`}
                      secondary={user.email}
                    />
                    <Chip
                      label={user.role}
                      size="small"
                      color={user.role === 'MENTOR' ? 'success' : 'default'}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* User Distribution */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                User Distribution
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <PieChart data={roleDistribution} size={180} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Platform Activity */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
                Platform Activity
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Session Requests</Typography>
                  <Typography variant="h6" fontWeight={600}>156</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Completed Sessions</Typography>
                  <Typography variant="h6" fontWeight={600}>89</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Reviews Submitted</Typography>
                  <Typography variant="h6" fontWeight={600}>67</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Avg. Rating</Typography>
                  <Typography variant="h6" fontWeight={600}>4.8 ⭐</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
