const InterviewSlot = require('../models/InterviewSlot');
const Candidate = require('../models/Candidate');
const Interviewer = require('../models/Interviewer');

// Get all interviewers
exports.getInterviewers = async (req, res) => {
  try {
    const interviewers = await Interviewer.find().select('_id name email department');
    res.json({
      success: true,
      data: interviewers.map(i => ({
        id: i._id,
        name: i.name,
        email: i.email,
        department: i.department
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all candidates
exports.getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().select('_id name email phone position');
    res.json({
      success: true,
      data: candidates.map(c => ({
        id: c._id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        position: c.position
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get slots for a specific interviewer
exports.getSlots = async (req, res) => {
  try {
    const { interviewerId } = req.params;
    
    const slots = await InterviewSlot.find({ interviewerId })
      .populate('candidateId', 'name email phone position')
      .populate('interviewerId', 'name email')
      .sort({ startUtc: 1 });
    
    const formattedSlots = slots.map(slot => ({
      id: slot._id,
      candidateId: slot.candidateId._id,
      candidateName: slot.candidateId.name,
      candidateEmail: slot.candidateId.email,
      candidatePhone: slot.candidateId.phone,
      candidatePosition: slot.candidateId.position,
      interviewerId: slot.interviewerId._id,
      interviewerName: slot.interviewerId.name,
      startUtc: slot.startUtc,
      endUtc: slot.endUtc,
      status: slot.status,
      notes: slot.notes
    }));
    
    res.json({
      success: true,
      data: formattedSlots
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// Schedule a new interview
exports.scheduleInterview = async (req, res) => {
  try {
    const { candidateId, interviewerId, startUtc } = req.body;
    
  
    if (!candidateId || !interviewerId || !startUtc) {
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: candidateId, interviewerId, startUtc' 
      });
    }
    
    // Validate start date
    const start = new Date(startUtc);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid date format for startUtc' 
      });
    }
    
    // Automatically set end time to start + 2 hours
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    
    // Check if candidate and interviewer exist
    const [candidate, interviewer] = await Promise.all([
      Candidate.findById(candidateId),
      Interviewer.findById(interviewerId)
    ]);
    
    if (!candidate) {
      return res.status(404).json({ 
        success: false,
        message: 'Candidate not found' 
      });
    }
    
    if (!interviewer) {
      return res.status(404).json({ 
        success: false,
        message: 'Interviewer not found' 
      });
    }
    
    // Check for overlapping interviews with the same interviewer
    // existing interview's [startUtc, endUtc) range
    const overlappingSlot = await InterviewSlot.findOne({
      interviewerId,
      $or: [
        // Request start falls within existing interview
        { 
          startUtc: { $lte: start }, 
          endUtc: { $gt: start } 
        },
        // Request start is before existing interview but end overlaps
        {
          startUtc: { $lt: end },
          endUtc: { $gt: start }
        }
      ]
    }).populate('candidateId', 'name email');
    
    if (overlappingSlot) {
      const conflictCandidate = overlappingSlot.candidateId;
      return res.status(409).json({
        success: false,
        message: `Conflict: Interviewer already booked with ${conflictCandidate.name} from ${new Date(overlappingSlot.startUtc).toLocaleString()} to ${new Date(overlappingSlot.endUtc).toLocaleString()}`,
        data: {
          conflictingCandidate: conflictCandidate.name,
          startUtc: overlappingSlot.startUtc,
          endUtc: overlappingSlot.endUtc
        }
      });
    }
    
    // Create new slot with 2-hour duration
    const newSlot = new InterviewSlot({
      candidateId,
      interviewerId,
      startUtc: start,
      endUtc: end,
      status: 'Applied'
    });
    
    await newSlot.save();
    
    // Populate
    await newSlot.populate('candidateId', 'name email phone position');
    await newSlot.populate('interviewerId', 'name email');
    
    res.status(201).json({
      success: true,
      data: {
        id: newSlot._id,
        candidateId: newSlot.candidateId._id,
        candidateName: newSlot.candidateId.name,
        candidateEmail: newSlot.candidateId.email,
        candidatePhone: newSlot.candidateId.phone,
        candidatePosition: newSlot.candidateId.position,
        interviewerId: newSlot.interviewerId._id,
        interviewerName: newSlot.interviewerId.name,
        startUtc: newSlot.startUtc,
        endUtc: newSlot.endUtc,
        status: newSlot.status
      }
    });
    
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ 
        success: false,
        message: 'Duplicate booking detected. Please check for conflicts.' 
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};


// Update interview status

exports.updateStatus = async (req, res) => {
  try {
    const { slotId } = req.params;
    const { status } = req.body;
    
    if (!status || !['Applied', 'Technical Round', 'Offered', 'Rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid status. Must be: Applied, Technical Round, Offered, or Rejected' 
      });
    }
    
    const slot = await InterviewSlot.findByIdAndUpdate(
      slotId,
      { status },
      { new: true, runValidators: true }
    ).populate('candidateId', 'name email')
     .populate('interviewerId', 'name email');
    
    if (!slot) {
      return res.status(404).json({ 
        success: false,
        message: 'Slot not found' 
      });
    }
    
    res.json({
      success: true,
      data: {
        id: slot._id,
        candidateName: slot.candidateId.name,
        interviewerName: slot.interviewerId.name,
        startUtc: slot.startUtc,
        endUtc: slot.endUtc,
        status: slot.status
      }
    });
    
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};



// Create a new interviewer
exports.createInterviewer = async (req, res) => {
  try {
    const { name, email, department } = req.body;
    
    // Validate required fields
    if (!name || !email || !department) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, department'
      });
    }
    
    
    const existingInterviewer = await Interviewer.findOne({ email });
    if (existingInterviewer) {
      return res.status(409).json({
        success: false,
        message: 'Interviewer with this email already exists'
      });
    }
    
    const newInterviewer = new Interviewer({
      name,
      email,
      department
    });
    
    await newInterviewer.save();
    
    res.status(201).json({
      success: true,
      data: {
        id: newInterviewer._id,
        name: newInterviewer.name,
        email: newInterviewer.email,
        department: newInterviewer.department
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// Create a new candidate
exports.createCandidate = async (req, res) => {
  try {
    const { name, email, phone, position } = req.body;
    
    // Validate required fields
    if (!name || !email || !position) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, position'
      });
    }
    
   
    const existingCandidate = await Candidate.findOne({ email });
    if (existingCandidate) {
      return res.status(409).json({
        success: false,
        message: 'Candidate with this email already exists'
      });
    }
    
    const newCandidate = new Candidate({
      name,
      email,
      phone: phone || '',
      position
    });
    
    await newCandidate.save();
    
    res.status(201).json({
      success: true,
      data: {
        id: newCandidate._id,
        name: newCandidate.name,
        email: newCandidate.email,
        phone: newCandidate.phone,
        position: newCandidate.position
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};