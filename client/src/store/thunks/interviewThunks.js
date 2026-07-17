import { createAsyncThunk } from "@reduxjs/toolkit";
import { apiService } from "../../services/api";
import {
  setSlots,
  addSlot,
  updateSlot,
  setLoading,
  setError,
} from "../slices/slotSlice";
import {
  setInterviewers,
  setCandidates,
  setSelectedInterviewer,
} from "../slices/interviewSlice";
import { showToast } from "../slices/uiSlice";

// Fetch all interviewers
export const fetchInterviewers = createAsyncThunk(
  "interview/fetchInterviewers",
  async (_, { dispatch }) => {
    try {
      const data = await apiService.getInterviewers();
      dispatch(setInterviewers(data));
      return data;
    } catch (error) {
      dispatch(
        showToast({
          message: "Failed to load interviewers",
          type: "error",
        }),
      );
      throw error;
    }
  },
);

// Fetch all candidates
export const fetchCandidates = createAsyncThunk(
  "interview/fetchCandidates",
  async (_, { dispatch }) => {
    try {
      const data = await apiService.getCandidates();
      dispatch(setCandidates(data));
      return data;
    } catch (error) {
      dispatch(
        showToast({
          message: "Failed to load candidates",
          type: "error",
        }),
      );
      throw error;
    }
  },
);

// Fetch slots for a specific interviewer

export const fetchSlots = createAsyncThunk(
  "slots/fetchSlots",
  async (interviewerId, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const data = await apiService.getSlots(interviewerId);
      dispatch(setSlots(data));
      dispatch(setLoading(false));
      return data;
    } catch (error) {
      dispatch(setLoading(false));
      dispatch(setError(error.message));
      dispatch(
        showToast({
          message: "Failed to load interview slots",
          type: "error",
        }),
      );
      throw error;
    }
  },
);

// Schedule a new interview
export const scheduleInterview = createAsyncThunk(
  "slots/scheduleInterview",
  async (interviewData, { dispatch }) => {
    try {
      dispatch(setLoading(true));
      const newSlot = await apiService.scheduleInterview(interviewData);
      dispatch(addSlot(newSlot));
      dispatch(setLoading(false));
      dispatch(
        showToast({
          message: "Interview booked successfully!",
          type: "success",
        }),
      );
      return newSlot;
    } catch (error) {
      dispatch(setLoading(false));
      if (error.response?.status === 409) {
        dispatch(
          showToast({
            message: error.response.data.message,
            type: "error",
          }),
        );
      } else {
        dispatch(
          showToast({
            message: "Failed to book interview",
            type: "error",
          }),
        );
      }
      throw error;
    }
  },
);

// Update interview status
export const updateInterviewStatus = createAsyncThunk(
  "slots/updateStatus",
  async ({ slotId, status }, { dispatch }) => {
    try {
      const updatedSlot = await apiService.updateStatus(slotId, status);
      dispatch(updateSlot({ id: slotId, updates: { status } }));
      dispatch(
        showToast({
          message: `Status updated to ${status}`,
          type: "success",
        }),
      );
      return updatedSlot;
    } catch (error) {
      dispatch(
        showToast({
          message: " Failed to update status",
          type: "error",
        }),
      );
      throw error;
    }
  },
);

// Initialize app data
export const initializeApp = createAsyncThunk(
  "app/initialize",
  async (_, { dispatch }) => {
    try {
      await Promise.all([
        dispatch(fetchInterviewers()),
        dispatch(fetchCandidates()),
      ]);
    } catch (error) {
      console.error("Failed to initialize app:", error);
    }
  },
);
