import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardActions, Typography, Button, Avatar, Box, Chip } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import LocationOnIcon from '@mui/icons-material/LocationOn';

export default function MentorCard({ mentor }) {
  const expertiseList = mentor.expertise ? mentor.expertise.split(',').map(e => e.trim()).filter(Boolean) : [];

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'visible' }}>
      <Box sx={{ height: 6, background: 'linear-gradient(90deg, #0D7377, #14A3A8, #F2A154)', borderRadius: '16px 16px 0 0' }} />
      <CardContent sx={{ flex: 1, pt: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontSize: 20, fontWeight: 700, mr: 2 }}>
            {mentor.firstName?.[0]}{mentor.lastName?.[0]}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
              {mentor.firstName} {mentor.lastName}
            </Typography>
            {mentor.occupation && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                <WorkIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                <Typography variant="caption" color="text.secondary">{mentor.occupation}</Typography>
              </Box>
            )}
          </Box>
        </Box>

        {mentor.address && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <LocationOnIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">{mentor.address}</Typography>
          </Box>
        )}

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {mentor.bio || 'No bio available.'}
        </Typography>

        {expertiseList.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {expertiseList.slice(0, 4).map((skill) => (
              <Chip key={skill} label={skill} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 24 }} />
            ))}
            {expertiseList.length > 4 && (
              <Chip label={`+${expertiseList.length - 4}`} size="small" sx={{ fontSize: '0.7rem', height: 24 }} />
            )}
          </Box>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button component={Link} to={`/mentors/${mentor.id}`} variant="contained" fullWidth size="small">
          View Profile
        </Button>
      </CardActions>
    </Card>
  );
}
