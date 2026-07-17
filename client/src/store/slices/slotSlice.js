import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  statusFilter: 'all',
  loading: false,
  error: null,
};

const slotSlice = createSlice({
  name: 'slots',
  initialState,
  reducers: {
    setSlots: (state, action) => {
      state.items = action.payload;
    },
    addSlot: (state, action) => {
      state.items.push(action.payload);
    },
    updateSlot: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.items.findIndex(slot => slot.id === id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...updates };
      }
    },
    removeSlot: (state, action) => {
      state.items = state.items.filter(slot => slot.id !== action.payload);
    },
    setStatusFilter: (state, action) => {
      state.statusFilter = action.payload;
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
  setSlots,
  addSlot,
  updateSlot,
  removeSlot,
  setStatusFilter,
  setLoading,
  setError,
  clearError,
} = slotSlice.actions;

export default slotSlice.reducer;