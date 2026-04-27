import { createSlice } from '@reduxjs/toolkit';

const reviewSlice = createSlice({
  name: 'reviews',
  initialState: {
    reviews: [],
    loading: false,
    error: null,
  },
  reducers: {
    setReviewsLoading(state) { state.loading = true; state.error = null; },
    setReviews(state, action) { state.reviews = action.payload; state.loading = false; },
    setReviewsError(state, action) { state.error = action.payload; state.loading = false; },
    clearReviewError(state) { state.error = null; },
  },
});

export const { setReviewsLoading, setReviews, setReviewsError, clearReviewError } = reviewSlice.actions;
export default reviewSlice.reducer;
