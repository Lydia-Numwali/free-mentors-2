import { createSlice } from '@reduxjs/toolkit';

const mentorSlice = createSlice({
  name: 'mentors',
  initialState: {
    mentors: [],
    selectedMentor: null,
    loading: false,
    error: null,
  },
  reducers: {
    setMentorsLoading(state) { state.loading = true; state.error = null; },
    setMentors(state, action) { state.mentors = action.payload; state.loading = false; },
    setSelectedMentor(state, action) { state.selectedMentor = action.payload; state.loading = false; },
    setMentorsError(state, action) { state.error = action.payload; state.loading = false; },
    clearMentorError(state) { state.error = null; },
  },
});

export const { setMentorsLoading, setMentors, setSelectedMentor, setMentorsError, clearMentorError } = mentorSlice.actions;
export default mentorSlice.reducer;
