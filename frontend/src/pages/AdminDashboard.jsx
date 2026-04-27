import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Typography, Box, Tabs, Tab, Alert, Snackbar, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Grid, Avatar,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import StatusChip from '../components/StatusChip';
import LoadingState from '../components/LoadingState';
import { GET_ALL_USERS } from '../graphql/queries';
import { CHANGE_USER_TO_MENTOR } from '../graphql/mutations';

function StatCard({ icon, title, value, color }) {
  return (
    <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.main`, width: 52, height: 52 }}>{icon}</Avatar>
      <Box>
        <Typography variant="h4" fontWeight={700}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{title}</Typography>
      </Box>
    </Paper>
  );
}

export default function AdminDashboard() {
  const { data, loading, error, refetch } = useQuery(GET_ALL_USERS);
  const [changeToMentor] = useMutation(CHANGE_USER_TO_MENTOR);
  const [tab, setTab] = useState(0);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, user: null });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const users = data?.allUsers || [];
  const roles = ['ALL', 'USER', 'MENTOR', 'ADMIN'];
  const filtered = tab === 0 ? users : users.filter(u => u.role === roles[tab]);

  const handlePromote = async () => {
    const u = confirmDialog.user;
    if (!u) return;
    try {
      const { data } = await changeToMentor({ variables: { userId: u.id } });
      if (data.changeUserToMentor.success) {
        setSnackbar({ open: true, message: data.changeUserToMentor.message, severity: 'success' });
        refetch();
      } else {
        setSnackbar({ open: true, message: data.changeUserToMentor.message, severity: 'error' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Failed to change user role.', severity: 'error' });
    }
    setConfirmDialog({ open: false, user: null });
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>Admin Dashboard</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Manage users and platform settings.
      </Typography>

      {/* Stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<PeopleIcon />} title="Total Users" value={users.length} color="primary" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<SchoolIcon />} title="Mentors" value={users.filter(u => u.role === 'MENTOR').length} color="success" />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon={<PersonIcon />} title="Regular Users" value={users.filter(u => u.role === 'USER').length} color="info" />
        </Grid>
      </Grid>

      <Paper>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tab label={`All (${users.length})`} />
          <Tab label={`Users (${users.filter(u => u.role === 'USER').length})`} />
          <Tab label={`Mentors (${users.filter(u => u.role === 'MENTOR').length})`} />
          <Tab label={`Admins (${users.filter(u => u.role === 'ADMIN').length})`} />
        </Tabs>

        {loading && <LoadingState />}
        {error && <Alert severity="error" sx={{ m: 2 }}>Failed to load users.</Alert>}

        {!loading && (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Occupation</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light', fontSize: 13 }}>
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </Avatar>
                        {u.firstName} {u.lastName}
                      </Box>
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell><StatusChip status={u.role} /></TableCell>
                    <TableCell>{u.occupation || '—'}</TableCell>
                    <TableCell>
                      {u.role === 'USER' && (
                        <Button size="small" variant="outlined" onClick={() => setConfirmDialog({ open: true, user: u })}>
                          Make a Mentor
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                      <Typography color="text.secondary">No users found in this category.</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Confirm Dialog */}
      <Dialog open={confirmDialog.open} onClose={() => setConfirmDialog({ open: false, user: null })}>
        <DialogTitle>Promote to Mentor</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to make <strong>{confirmDialog.user?.firstName} {confirmDialog.user?.lastName}</strong> a mentor?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog({ open: false, user: null })}>Cancel</Button>
          <Button variant="contained" onClick={handlePromote}>Confirm</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
