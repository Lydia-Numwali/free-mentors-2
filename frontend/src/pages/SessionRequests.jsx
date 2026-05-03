import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { Typography, Box, Tabs, Tab, Alert, Snackbar } from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote';
import SessionCard from '../components/SessionCard';
import LoadingState from '../components/LoadingState';
import { GET_MENTOR_SESSION_REQUESTS } from '../graphql/queries';
import { ACCEPT_SESSION, REJECT_SESSION } from '../graphql/mutations';

export default function SessionRequests() {
  const { data, loading, error, refetch } = useQuery(GET_MENTOR_SESSION_REQUESTS);
  const [tab, setTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [acceptSession] = useMutation(ACCEPT_SESSION);
  const [rejectSession] = useMutation(REJECT_SESSION);

  const sessions = data?.mentorSessionRequests || [];
  const statuses = ['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'];
  const filtered = tab === 0 ? sessions : sessions.filter(s => s.status === statuses[tab]);

  const handleAccept = async (id) => {
    try {
      const { data } = await acceptSession({ variables: { sessionId: id } });
      if (data.acceptMentorshipSession.success) {
        setSnackbar({ open: true, message: 'Session accepted!', severity: 'success' });
        refetch();
      } else {
        setSnackbar({ open: true, message: data.acceptMentorshipSession.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to accept session.', severity: 'error' });
    }
  };

  const handleReject = async (id) => {
    try {
      const { data } = await rejectSession({ variables: { sessionId: id } });
      if (data.rejectMentorshipSession.success) {
        setSnackbar({ open: true, message: 'Session rejected.', severity: 'info' });
        refetch();
      } else {
        setSnackbar({ open: true, message: data.rejectMentorshipSession.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to reject session.', severity: 'error' });
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>Session Requests</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Manage your mentorship session requests.
      </Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab label={`All (${sessions.length})`} />
        <Tab label={`Pending (${sessions.filter(s => s.status === 'PENDING').length})`} />
        <Tab label={`Accepted (${sessions.filter(s => s.status === 'ACCEPTED').length})`} />
        <Tab label={`Rejected (${sessions.filter(s => s.status === 'REJECTED').length})`} />
      </Tabs>

      {loading && <LoadingState message="Loading requests..." />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>Failed to load requests.</Alert>}

      {!loading && filtered.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <EventNoteIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">No session requests</Typography>
          <Typography variant="body2" color="text.secondary">New requests from mentees will appear here.</Typography>
        </Box>
      )}

      {filtered.map((session) => (
        <SessionCard
          key={session.id}
          session={session}
          isMentorView
          showActions
          onAccept={handleAccept}
          onReject={handleReject}
        />
      ))}

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
