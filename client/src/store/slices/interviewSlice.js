import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  interviewers: [],
  candidates: [],
  selectedInterviewer: null,
  selectedCandidate: null,
  loading: false,
  error: null,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setInterviewers: (state, action) => {
      state.interviewers = action.payload;
      if (action.payload.length > 0 && !state.selectedInterviewer) {
        state.selectedInterviewer = action.payload[0].id;
      }
    },
    setCandidates: (state, action) => {
      state.candidates = action.payload;
    },
    setSelectedInterviewer: (state, action) => {
      state.selectedInterviewer = action.payload;
    },
    setSelectedCandidate: (state, action) => {
      state.selectedCandidate = action.payload;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setInterviewers,
  setCandidates,
  setSelectedInterviewer,
  setSelectedCandidate,
  setLoading,
  setError,
  clearError,
} = interviewSlice.actions;

export default interviewSlice.reducer;