import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  reports: [],
  currentReport: null,
  loading: false,
  error: null
};

const reportSlice = createSlice({
  name: 'report',
  initialState,
  reducers: {
    reportOperationStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchReportsSuccess: (state, action) => {
      state.loading = false;
      state.reports = action.payload;
    },
    uploadReportSuccess: (state, action) => {
      state.loading = false;
      state.currentReport = action.payload;
      state.reports.unshift(action.payload);
    },
    deleteReportSuccess: (state, action) => {
      state.loading = false;
      state.reports = state.reports.filter((r) => r._id !== action.payload);
    },
    reportOperationFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearCurrentReport: (state) => {
      state.currentReport = null;
    }
  }
});

export const {
  reportOperationStart,
  fetchReportsSuccess,
  uploadReportSuccess,
  deleteReportSuccess,
  reportOperationFailure,
  clearCurrentReport
} = reportSlice.actions;

export default reportSlice.reducer;
