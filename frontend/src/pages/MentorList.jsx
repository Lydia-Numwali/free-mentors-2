import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Container, Typography, Grid, Box, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import MentorCard from '../components/MentorCard';
import LoadingState from '../components/LoadingState';
import { GET_ALL_MENTORS } from '../graphql/queries';

export default function MentorList() {
  const [search, setSearch] = useState('');
  const { data, loading, error } = useQuery(GET_ALL_MENTORS, { variables: { search: search || undefined } });

  const mentors = data?.allMentors || [];

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Box sx={{ textAlign: 'center', mb: 5 }}>
        <Typography variant="h3" fontWeight={700} sx={{ mb: 1 }}>Our Mentors</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 500, mx: 'auto' }}>
          Browse our community of experienced professionals ready to help you grow.
        </Typography>
        <TextField
          placeholder="Search by name, expertise, or occupation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ maxWidth: 500, width: '100%' }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>,
          }}
        />
      </Box>

      {loading && <LoadingState message="Loading mentors..." />}
      {error && <Typography color="error" textAlign="center">Failed to load mentors.</Typography>}

      {!loading && mentors.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">No mentors found</Typography>
          <Typography variant="body2" color="text.secondary">Try adjusting your search criteria.</Typography>
        </Box>
      )}

      <Grid container spacing={3}>
        {mentors.map((mentor) => (
          <Grid item xs={12} sm={6} md={4} key={mentor.id}>
            <MentorCard mentor={mentor} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}
