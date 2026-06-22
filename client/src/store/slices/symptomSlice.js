import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  logs: [],
  trends: [],
  library: [],
  loading: false,
  error: null
};

const symptomSlice = createSlice({
  name: 'symptom',
  initialState,
  reducers: {
    symptomStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSymptomLogsSuccess: (state, action) => {
      state.loading = false;
      state.logs = action.payload;
    },
    fetchSymptomLibrarySuccess: (state, action) => {
      state.loading = false;
      state.library = action.payload;
    },
    fetchSymptomTrendsSuccess: (state, action) => {
      state.loading = false;
      state.trends = action.payload;
    },
    logSymptomSuccess: (state, action) => {
      state.loading = false;
      const targetDate = new Date(action.payload.date).toDateString();
      const existingIdx = state.logs.findIndex(
        (l) => new Date(l.date).toDateString() === targetDate
      );
      if (existingIdx >= 0) {
        state.logs[existingIdx] = action.payload;
      } else {
        state.logs.unshift(action.payload);
      }
    },
    symptomFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    }
  }
});

export const {
  symptomStart,
  fetchSymptomLogsSuccess,
  fetchSymptomLibrarySuccess,
  fetchSymptomTrendsSuccess,
  logSymptomSuccess,
  symptomFailure
} = symptomSlice.actions;

export default symptomSlice.reducer;
