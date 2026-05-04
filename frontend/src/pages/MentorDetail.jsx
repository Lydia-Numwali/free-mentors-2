import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { useSelector } from 'react-redux';
import {
  Container, Typography, Box, Grid, Paper, Avatar, Chip,
  Button, Divider, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Snackbar, Alert, Rating,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EmailIcon from '@mui/icons-material/Email';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarIcon from '@mui/icons-material/Star';
import LoadingState from '../components/LoadingState';
import ReviewCard from '../components/ReviewCard';
import { GET_MENTOR_BY_ID, GET_MENTOR_REVIEWS } from '../graphql/queries';
import { CREATE_MENTORSHIP_SESSION } from '../graphql/mutations';

export default function MentorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [questions, setQuestions] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const { data, loading, error } = useQuery(GET_MENTOR_BY_ID, {
    variables: { mentorId: id },
  });

  const { data: reviewsData, loading: reviewsLoading } = useQuery(GET_MENTOR_REVIEWS, {
    variables: { mentorId: id },
  });

  const [createSession, { loading: submitting }] = useMutation(CREATE_MENTORSHIP_SESSION);

  const mentor = data?.mentorById;
  const reviews = reviewsData?.mentorReviews || [];
  const expertiseList = mentor?.expertise
    ? mentor.expertise.split(',').map((e) => e.trim()).filter(Boolean)
    : [];

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const handleRequestClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/mentors/${id}` } });
      return;
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!questions.trim() || !sessionDate || !sessionTime) return;
    try {
      const { data: res } = await createSession({
        variables: { 
          mentorId: id, 
          questions,
          sessionDate,
          sessionTime
        },
      });
      const result = res.createMentorshipSessionRequest;
      if (result.success) {
        setSnackbar({ open: true, message: 'Session request sent!', severity: 'success' });
        setDialogOpen(false);
        setQuestions('');
        setSessionDate('');
        setSessionTime('');
      } else {
        setSnackbar({ open: true, message: result.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to send request.', severity: 'error' });
    }
  };

  if (loading) return <LoadingState message="Loading profile..." />;

  if (error || !mentor) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" color="text.secondary">Mentor not found.</Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/mentors')}>Back to Mentors</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/mentors')}
        sx={{ mb: 3 }}
      >
        Back to Mentors
      </Button>

      <Grid container spacing={4}>
        {/* Left: Profile card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 96, height: 96, mx: 'auto', mb: 2,
                bgcolor: 'primary.main', fontSize: 32, fontWeight: 700,
              }}
            >
              {mentor.firstName?.[0]}{mentor.lastName?.[0]}
            </Avatar>

            <Typography variant="h6" fontWeight={700}>
              {mentor.firstName} {mentor.lastName}
            </Typography>

            {reviews.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1, gap: 0.5 }}>
                <Rating value={parseFloat(averageRating)} readOnly precision={0.1} size="small" />
                <Typography variant="body2" color="text.secondary">
                  {averageRating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </Typography>
              </Box>
            )}

            {mentor.occupation && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1, gap: 0.5 }}>
                <WorkIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.occupation}</Typography>
              </Box>
            )}

            {mentor.address && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5, gap: 0.5 }}>
                <LocationOnIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.address}</Typography>
              </Box>
            )}

            {mentor.email && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5, gap: 0.5 }}>
                <EmailIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.email}</Typography>
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            <Button variant="contained" fullWidth size="large" onClick={handleRequestClick}>
              Request Session
            </Button>

            {!isAuthenticated && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                You'll be asked to log in first
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Right: Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>About</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {mentor.bio || 'No bio provided.'}
            </Typography>
          </Paper>

          {expertiseList.length > 0 && (
            <Paper sx={{ p: 4, mb: 3 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Expertise</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {expertiseList.map((skill) => (
                  <Chip key={skill} label={skill} variant="outlined" color="primary" />
                ))}
              </Box>
            </Paper>
          )}

          {/* Reviews Section */}
          <Paper sx={{ p: 4 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Reviews ({reviews.length})
            </Typography>
            {reviewsLoading && <LoadingState message="Loading reviews..." />}
            {!reviewsLoading && reviews.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No reviews yet. Be the first to leave a review!
              </Typography>
            )}
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </Paper>
        </Grid>
      </Grid>

      {/* Session Request Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Request a Session with {mentor.firstName}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Describe what you'd like to discuss and select your preferred date and time.
          </Typography>
          <TextField
            label="Your questions"
            multiline
            rows={4}
            fullWidth
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder="e.g. I want to learn about system design..."
            sx={{ mb: 2 }}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Preferred Date"
                type="date"
                fullWidth
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Preferred Time"
                type="time"
                fullWidth
                value={sessionTime}
                onChange={(e) => setSessionTime(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting || !questions.trim() || !sessionDate || !sessionTime}
          >
            {submitting ? 'Sending...' : 'Send Request'}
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
    </Container>
  );
}
