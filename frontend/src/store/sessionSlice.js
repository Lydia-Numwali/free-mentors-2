import { createSlice } from '@reduxjs/toolkit';

const sessionSlice = createSlice({
  name: 'sessions',
  initialState: {
    sessions: [],
    mentorRequests: [],
    loading: false,
    error: null,
  },
  reducers: {
    setSessionsLoading(state) { state.loading = true; state.error = null; },
    setSessions(state, action) { state.sessions = action.payload; state.loading = false; },
    setMentorRequests(state, action) { state.mentorRequests = action.payload; state.loading = false; },
    updateSessionStatus(state, action) {
      const { id, status } = action.payload;
      const idx1 = state.sessions.findIndex(s => s.id === id);
      if (idx1 !== -1) state.sessions[idx1].status = status;
      const idx2 = state.mentorRequests.findIndex(s => s.id === id);
      if (idx2 !== -1) state.mentorRequests[idx2].status = status;
      state.loading = false;
    },
    setSessionsError(state, action) { state.error = action.payload; state.loading = false; },
    clearSessionError(state) { state.error = null; },
  },
});

export const { setSessionsLoading, setSessions, setMentorRequests, updateSessionStatus, setSessionsError, clearSessionError } = sessionSlice.actions;
export default sessionSlice.reducer;
