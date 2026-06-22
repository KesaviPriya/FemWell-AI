import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import assessmentReducer from './slices/assessmentSlice.js';
import reportReducer from './slices/reportSlice.js';
import journalReducer from './slices/journalSlice.js';
import symptomReducer from './slices/symptomSlice.js';
import notificationReducer from './slices/notificationSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    assessment: assessmentReducer,
    report: reportReducer,
    journal: journalReducer,
    symptom: symptomReducer,
    notification: notificationReducer
  }
});

export default store;
