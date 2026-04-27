import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import { useSelector } from 'react-redux';
import {
  Container, Typography, Box, Grid, Paper, Avatar, Chip, Button, Rating,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert, Divider,
} from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import EmailIcon from '@mui/icons-material/Email';
import LoadingState from '../components/LoadingState';
import ReviewCard from '../components/ReviewCard';
import FormInput from '../components/FormInput';
import { GET_MENTOR_BY_ID, GET_MENTOR_REVIEWS } from '../graphql/queries';
import { CREATE_MENTORSHIP_SESSION, CREATE_REVIEW } from '../graphql/mutations';

export default function MentorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [questions, setQuestions] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const { data: mentorData, loading } = useQuery(GET_MENTOR_BY_ID, { variables: { mentorId: id } });
  const { data: reviewsData, refetch: refetchReviews } = useQuery(GET_MENTOR_REVIEWS, { variables: { mentorId: id } });

  const [createSession, { loading: sessionLoading }] = useMutation(CREATE_MENTORSHIP_SESSION);
  const [createReview, { loading: reviewLoading }] = useMutation(CREATE_REVIEW);

  const mentor = mentorData?.mentorById;
  const reviews = reviewsData?.mentorReviews || [];
  const avgRating = reviews.length > 0 ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const expertiseList = mentor?.expertise ? mentor.expertise.split(',').map(e => e.trim()).filter(Boolean) : [];

  const handleRequestSessionClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSessionDialog(true);
  };

  const handleRequestSession = async () => {
    if (!questions.trim()) return;
    try {
      const { data } = await createSession({ variables: { mentorId: id, questions } });
      if (data.createMentorshipSessionRequest.success) {
        setSnackbar({ open: true, message: 'Session request sent!', severity: 'success' });
        setSessionDialog(false);
        setQuestions('');
      } else {
        setSnackbar({ open: true, message: data.createMentorshipSessionRequest.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to send request.', severity: 'error' });
    }
  };

  const handleCreateReview = async () => {
    if (!isAuthenticated) {
      setSnackbar({ open: true, message: 'Please log in to write a review.', severity: 'warning' });
      navigate('/login');
      return;
    }
    if (!reviewForm.comment.trim()) return;
    try {
      const { data } = await createReview({ variables: { mentorId: id, rating: reviewForm.rating, comment: reviewForm.comment } });
      if (data.createReview.success) {
        setSnackbar({ open: true, message: 'Review submitted!', severity: 'success' });
        setReviewDialog(false);
        setReviewForm({ rating: 5, comment: '' });
        refetchReviews();
      } else {
        setSnackbar({ open: true, message: data.createReview.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to submit review.', severity: 'error' });
    }
  };

  if (loading) return <LoadingState message="Loading mentor profile..." />;
  if (!mentor) return <Container sx={{ py: 8, textAlign: 'center' }}><Typography variant="h5">Mentor not found</Typography></Container>;

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Grid container spacing={4}>
        {/* Profile Header */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, textAlign: 'center', position: 'sticky', top: 100 }}>
            <Avatar sx={{ width: 100, height: 100, mx: 'auto', mb: 2, bgcolor: 'primary.main', fontSize: 36, fontWeight: 700 }}>
              {mentor.firstName?.[0]}{mentor.lastName?.[0]}
            </Avatar>
            <Typography variant="h5" fontWeight={700}>{mentor.firstName} {mentor.lastName}</Typography>
            {mentor.occupation && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 1 }}>
                <WorkIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.occupation}</Typography>
              </Box>
            )}
            {mentor.address && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5 }}>
                <LocationOnIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.address}</Typography>
              </Box>
            )}
            {mentor.email && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5 }}>
                <EmailIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">{mentor.email}</Typography>
              </Box>
            )}
            
            {reviews.length > 0 && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Rating value={avgRating} readOnly precision={0.5} size="small" />
                <Typography variant="body2" color="text.secondary">({reviews.length})</Typography>
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button variant="contained" fullWidth onClick={handleRequestSessionClick}>
                Request Session
              </Button>
              {isAuthenticated && user?.id !== id && (
                <Button variant="outlined" fullWidth onClick={() => setReviewDialog(true)}>
                  Write a Review
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, mb: 3 }}>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>About</Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              {mentor.bio || 'This mentor hasn\'t added a bio yet.'}
            </Typography>
          </Paper>

          {expertiseList.length > 0 && (
            <Paper sx={{ p: 4, mb: 3 }}>
              <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>Expertise</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {expertiseList.map((skill) => (
                  <Chip key={skill} label={skill} color="primary" variant="outlined" />
                ))}
              </Box>
            </Paper>
          )}

          {/* Reviews */}
          <Paper sx={{ p: 4 }}>
            <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
              Reviews {reviews.length > 0 && `(${reviews.length})`}
            </Typography>
            {reviews.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No reviews yet. Be the first to review this mentor!</Typography>
            ) : (
              reviews.map((review) => <ReviewCard key={review.id} review={review} />)
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Session Request Dialog */}
      <Dialog open={sessionDialog} onClose={() => setSessionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Request Mentorship Session</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Describe what you'd like to discuss with {mentor.firstName}.
          </Typography>
          <FormInput label="Your Questions" name="questions" value={questions} onChange={(e) => setQuestions(e.target.value)} multiline rows={4} required />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSessionDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleRequestSession} disabled={sessionLoading || !questions.trim()}>
            {sessionLoading ? 'Sending...' : 'Send Request'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onClose={() => setReviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Review {mentor.firstName} {mentor.lastName}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, mt: 1 }}>
            <Typography variant="body2">Rating:</Typography>
            <Rating value={reviewForm.rating} onChange={(_, v) => setReviewForm({ ...reviewForm, rating: v || 1 })} />
          </Box>
          <FormInput label="Your Review" name="comment" value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} multiline rows={3} required />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setReviewDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateReview} disabled={reviewLoading || !reviewForm.comment.trim()}>
            {reviewLoading ? 'Submitting...' : 'Submit Review'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Container>
  );
}
