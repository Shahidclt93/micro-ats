const mongoose = require('mongoose');

const interviewSlotSchema = new mongoose.Schema({
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: [true, 'Candidate ID is required']
  },
  interviewerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interviewer',
    required: [true, 'Interviewer ID is required']
  },
  startUtc: {
    type: Date,
    required: [true, 'Start time is required']
  },
  endUtc: {
    type: Date,
    required: [true, 'End time is required']
  },
  status: {
    type: String,
    enum: ['Applied', 'Technical Round', 'Offered', 'Rejected'],
    default: 'Applied'
  },
  notes: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index (prevent duplicate bookings)
interviewSlotSchema.index(
  { interviewerId: 1, startUtc: 1, endUtc: 1 }, 
  { unique: true }
);


interviewSlotSchema.index({ interviewerId: 1, startUtc: 1 });

module.exports = mongoose.model('InterviewSlot', interviewSlotSchema);