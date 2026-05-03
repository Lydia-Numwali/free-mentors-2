import React from 'react';
import { useQuery } from '@apollo/client';
import { useSelector } from 'react-redux';
import {
  Typography, Box, Grid, Paper, Alert, Card, CardContent, Avatar,
  Rating, Divider,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import RateReviewIcon from '@mui/icons-material/RateReview';
import LoadingState from '../components/LoadingState';
import { GET_MENTOR_REVIEWS } from '../graphql/queries';

export default function MyReviews() {
  const { user } = useSelector((state) => state.auth);
  const { data, loading, error } = useQuery(GET_MENTOR_REVIEWS, {
    variables: { mentorId: user?.id },
    skip: !user?.id,
  });

  // Log for debugging
  console.log('MyReviews - User:', user);
  console.log('MyReviews - Data:', data);
  console.log('MyReviews - Loading:', loading);
  console.log('MyReviews - Error:', error);
  
  if (error) {
    console.error('GraphQL Error:', error);
    console.error('Error message:', error.message);
    console.error('Network error:', error.networkError);
    console.error('GraphQL errors:', error.graphQLErrors);
    if (error.graphQLErrors && error.graphQLErrors.length > 0) {
      error.graphQLErrors.forEach((err, index) => {
        console.error(`GraphQL Error ${index}:`, err);
        console.error(`  Message: ${err.message}`);
        console.error(`  Path: ${err.path}`);
        console.error(`  Extensions:`, err.extensions);
      });
    }
  }

  const reviews = data?.mentorReviews || [];
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    percentage: reviews.length > 0 ? (reviews.filter(r => r.rating === star).length / reviews.length) * 100 : 0,
  }));

  if (loading) return <LoadingState message="Loading reviews..." />;

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>My Reviews</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        See what your mentees are saying about you
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load reviews: {error.message}
        </Alert>
      )}

      {/* Summary Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h2" fontWeight={700} color="primary.main">
              {averageRating}
            </Typography>
            <Rating value={parseFloat(averageRating)} readOnly precision={0.1} size="large" sx={{ my: 1 }} />
            <Typography variant="body2" color="text.secondary">
              Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
              Rating Distribution
            </Typography>
            {ratingDistribution.map(({ star, count, percentage }) => (
              <Box key={star} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 80 }}>
                  <Typography variant="body2">{star}</Typography>
                  <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                </Box>
                <Box sx={{ flex: 1, bgcolor: 'grey.200', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                  <Box
                    sx={{
                      width: `${percentage}%`,
                      height: '100%',
                      bgcolor: 'warning.main',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </Box>
                <Typography variant="body2" sx={{ minWidth: 40, textAlign: 'right' }}>
                  {count}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>

      {/* Reviews List */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        All Reviews ({reviews.length})
      </Typography>

      {reviews.length === 0 && (
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <RateReviewIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">No reviews yet</Typography>
              <Typography variant="body2" color="text.secondary">
                Reviews from your mentees will appear here
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={2}>
        {reviews.map((review) => (
          <Grid item xs={12} key={review.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'secondary.main' }}>
                      {review.mentee?.firstName?.[0]}{review.mentee?.lastName?.[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {review.mentee?.firstName} {review.mentee?.lastName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(review.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </Typography>
                    </Box>
                  </Box>
                  <Rating value={review.rating} readOnly size="small" />
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  {review.comment}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
