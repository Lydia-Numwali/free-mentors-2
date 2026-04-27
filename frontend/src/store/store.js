import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import mentorReducer from './mentorSlice';
import sessionReducer from './sessionSlice';
import reviewReducer from './reviewSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    mentors: mentorReducer,
    sessions: sessionReducer,
    reviews: reviewReducer,
  },
});

export default store;
