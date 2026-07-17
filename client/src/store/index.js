import { configureStore } from '@reduxjs/toolkit';
import interviewReducer from './slices/interviewSlice';
import slotReducer from './slices/slotSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    interview: interviewReducer,
    slots: slotReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['slots/setSlots', 'slots/addSlot'],
        ignoredPaths: ['slots.items', 'interview.interviewers', 'interview.candidates'],
      },
    }),
});