import React from 'react';
import { useQuery } from '@apollo/client';
import { Typography, Box, Tabs, Tab, Alert } from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote';
import SessionCard from '../components/SessionCard';
import LoadingState from '../components/LoadingState';
import { GET_MY_SESSIONS } from '../graphql/queries';

export default function UserDashboard() {
  const { data, loading, error } = useQuery(GET_MY_SESSIONS);
  const [tab, setTab] = React.useState(0);

  const sessions = data?.myMentorshipSessions || [];
  const statuses = ['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'];
  const filtered = tab === 0 ? sessions : sessions.filter(s => s.status === statuses[tab]);

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>My Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Track your mentorship session requests and their status.
      </Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label={`All (${sessions.length})`} />
        <Tab label={`Pending (${sessions.filter(s => s.status === 'PENDING').length})`} />
        <Tab label={`Accepted (${sessions.filter(s => s.status === 'ACCEPTED').length})`} />
        <Tab label={`Rejected (${sessions.filter(s => s.status === 'REJECTED').length})`} />
      </Tabs>

      {loading && <LoadingState message="Loading sessions..." />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load sessions.</Alert>}

      {!loading && filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <EventNoteIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">No sessions found</Typography>
          <Typography variant="body2" color="text.secondary">Browse mentors and request your first session!</Typography>
        </Box>
      )}

      {filtered.map((session) => (
        <SessionCard key={session.id} session={session} />
      ))}
    </Box>
  );
}
