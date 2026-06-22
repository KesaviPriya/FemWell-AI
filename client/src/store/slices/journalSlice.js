import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  entries: [],
  page: 1,
  total: 0,
  limit: 10,
  loading: false,
  error: null
};

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    journalStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchJournalSuccess: (state, action) => {
      state.loading = false;
      state.entries = action.payload.entries;
      state.page = action.payload.page;
      state.total = action.payload.total;
    },
    addJournalSuccess: (state, action) => {
      state.loading = false;
      state.entries.unshift(action.payload);
      state.total += 1;
    },
    deleteJournalSuccess: (state, action) => {
      state.loading = false;
      state.entries = state.entries.filter((j) => j._id !== action.payload);
      state.total -= 1;
    },
    journalFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    }
  }
});

export const {
  journalStart,
  fetchJournalSuccess,
  addJournalSuccess,
  deleteJournalSuccess,
  journalFailure
} = journalSlice.actions;

export default journalSlice.reducer;
