import React from 'react';
import { Card, CardContent, Typography, Box, Avatar, IconButton, Tooltip, Button } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import RateReviewIcon from '@mui/icons-material/RateReview';
import StatusChip from './StatusChip';

export default function SessionCard({ session, showActions = false, onAccept, onReject, onReview, isMentorView = false }) {
  const otherUser = isMentorView ? session.mentee : session.mentor;
  const dateStr = session.createdAt ? new Date(session.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
  
  const formatSessionDateTime = () => {
    if (!session.sessionDate) return null;
    const date = new Date(session.sessionDate);
    const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = session.sessionTime || '';
    return `${dateStr} at ${timeStr}`;
  };

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ bgcolor: 'primary.light', mr: 2, width: 44, height: 44 }}>
              {otherUser?.firstName?.[0]}{otherUser?.lastName?.[0]}
            </Avatar>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>
                {otherUser?.firstName} {otherUser?.lastName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {isMentorView ? session.menteeEmail : otherUser?.occupation || otherUser?.email}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StatusChip status={session.status} />
          </Box>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, p: 1.5, bgcolor: 'grey.50', borderRadius: 2, borderLeft: '3px solid', borderColor: 'primary.main' }}>
          <strong>Questions:</strong> {session.questions}
        </Typography>

        {formatSessionDateTime() && (
          <Typography variant="body2" color="primary.main" sx={{ mb: 1, fontWeight: 600 }}>
            📅 Scheduled: {formatSessionDateTime()}
          </Typography>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
          <Typography variant="caption" color="text.secondary">Requested: {dateStr}</Typography>
          {showActions && session.status === 'PENDING' && (
            <Box>
              <Tooltip title="Accept">
                <IconButton color="success" onClick={() => onAccept?.(session.id)} size="small">
                  <CheckCircleIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Reject">
                <IconButton color="error" onClick={() => onReject?.(session.id)} size="small">
                  <CancelIcon />
                </IconButton>
              </Tooltip>
            </Box>
          )}
          {!isMentorView && session.status === 'ACCEPTED' && onReview && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<RateReviewIcon />}
              onClick={() => onReview(session)}
            >
              Leave Review
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
