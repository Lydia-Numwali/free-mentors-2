import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Typography, Box, Tabs, Tab, Alert, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Button, Rating,
  Snackbar,
} from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote';
import SessionCard from '../components/SessionCard';
import LoadingState from '../components/LoadingState';
import { GET_MY_SESSIONS } from '../graphql/queries';
import { CREATE_REVIEW } from '../graphql/mutations';

export default function UserDashboard() {
  const { data, loading, error, refetch } = useQuery(GET_MY_SESSIONS);
  const [tab, setTab] = useState(0);
  const [reviewDialog, setReviewDialog] = useState({ open: false, session: null });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [createReview, { loading: submitting }] = useMutation(CREATE_REVIEW);

  const sessions = data?.myMentorshipSessions || [];
  const statuses = ['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'];
  const filtered = tab === 0 ? sessions : sessions.filter(s => s.status === statuses[tab]);

  const handleReviewClick = (session) => {
    setReviewDialog({ open: true, session });
    setRating(5);
    setComment('');
  };

  const handleSubmitReview = async () => {
    if (!comment.trim() || !reviewDialog.session) return;

    try {
      const { data: res } = await createReview({
        variables: {
          mentorId: reviewDialog.session.mentor.id,
          rating,
          comment,
        },
      });

      if (res.createReview.success) {
        setSnackbar({ open: true, message: 'Review submitted successfully!', severity: 'success' });
        setReviewDialog({ open: false, session: null });
        refetch();
      } else {
        setSnackbar({ open: true, message: res.createReview.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to submit review.', severity: 'error' });
    }
  };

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
        <SessionCard key={session.id} session={session} onReview={handleReviewClick} />
      ))}

      {/* Review Dialog */}
      <Dialog open={reviewDialog.open} onClose={() => setReviewDialog({ open: false, session: null })} maxWidth="sm" fullWidth>
        <DialogTitle>
          Leave a Review for {reviewDialog.session?.mentor?.firstName} {reviewDialog.session?.mentor?.lastName}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3, mt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Rating
            </Typography>
            <Rating
              value={rating}
              onChange={(_, newValue) => setRating(newValue || 1)}
              size="large"
            />
          </Box>
          <TextField
            label="Your review"
            multiline
            rows={4}
            fullWidth
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this mentor..."
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setReviewDialog({ open: false, session: null })}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmitReview}
            disabled={submitting || !comment.trim()}
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
