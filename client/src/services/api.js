import axios from 'axios';


console.log(import.meta.env.VITE_APP_API_URL)
const API_BASE_URL =  import.meta.env.VITE_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});



export const apiService = {

  // Get all interviewers
  getInterviewers: async () => {
    const response = await apiClient.get('/interviewers');
    return response.data.data;
  },

  // Get all candidates
  getCandidates: async () => {
    const response = await apiClient.get('/candidates');
    return response.data.data;
  },

  // Get slots for a specific interviewer
  getSlots: async (interviewerId) => {
    const response = await apiClient.get(`/slots/${interviewerId}`);
    return response.data.data;
  },

  // Schedule a new interview
  scheduleInterview: async (data) => {
    const response = await apiClient.post('/schedule', data);
    return response.data.data;
  },
  

  // Update interview status

  updateStatus: async (slotId, status) => {
    const response = await apiClient.patch(`/slots/${slotId}/status`, { status });
    return response.data.data;
  },

  // Delete an interview slot

  deleteSlot: async (slotId) => {
    const response = await apiClient.delete(`/slots/${slotId}`);
    return response.data;
  }
};