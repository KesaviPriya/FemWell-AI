import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  history: [],
  questions: [],
  currentAssessment: null,
  loading: false,
  error: null
};

const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    fetchStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchHistorySuccess: (state, action) => {
      state.loading = false;
      state.history = action.payload;
    },
    fetchQuestionsSuccess: (state, action) => {
      state.loading = false;
      state.questions = action.payload;
    },
    submitSuccess: (state, action) => {
      state.loading = false;
      state.currentAssessment = action.payload;
      state.history.unshift(action.payload);
    },
    operationFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearCurrentAssessment: (state) => {
      state.currentAssessment = null;
    }
  }
});

export const {
  fetchStart,
  fetchHistorySuccess,
  fetchQuestionsSuccess,
  submitSuccess,
  operationFailure,
  clearCurrentAssessment
} = assessmentSlice.actions;

export default assessmentSlice.reducer;
