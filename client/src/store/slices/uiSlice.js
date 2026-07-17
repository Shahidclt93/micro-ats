import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toast: {
    message: '',
    type: 'info',
    visible: false,
  },
  selectedDate: '',
  selectedHour: '09:00',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.toast = {
        message: action.payload.message,
        type: action.payload.type || 'info',
        visible: true,
      };
    },
    hideToast: (state) => {
      state.toast.visible = false;
    },
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },
    setSelectedHour: (state, action) => {
      state.selectedHour = action.payload;
    },
    resetToast: (state) => {
      state.toast = { message: '', type: 'info', visible: false };
    },
  },
});

export const {
  showToast,
  hideToast,
  setSelectedDate,
  setSelectedHour,
  resetToast,
} = uiSlice.actions;

export default uiSlice.reducer;