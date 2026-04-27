import React from 'react';
import { Card, CardContent, Typography, Box, Avatar, Rating, IconButton, Tooltip } from '@mui/material';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';

export default function ReviewCard({ review, showHideAction = false, onToggleHide }) {
  const dateStr = review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';

  return (
    <Card sx={{ mb: 2, opacity: review.isHidden ? 0.5 : 1 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Avatar sx={{ bgcolor: 'secondary.main', mr: 1.5, width: 36, height: 36, fontSize: 14 }}>
              {review.mentee?.firstName?.[0]}{review.mentee?.lastName?.[0]}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight={600}>
                {review.mentee?.firstName} {review.mentee?.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">{dateStr}</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Rating value={review.rating} readOnly size="small" />
            {showHideAction && (
              <Tooltip title={review.isHidden ? 'Show review' : 'Hide review'}>
                <IconButton size="small" onClick={() => onToggleHide?.(review.id)}>
                  {review.isHidden ? <VisibilityIcon fontSize="small" /> : <VisibilityOffIcon fontSize="small" />}
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {review.comment}
        </Typography>
      </CardContent>
    </Card>
  );
}
