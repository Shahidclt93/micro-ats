const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

// GET routes
router.get('/interviewers', scheduleController.getInterviewers);
router.get('/candidates', scheduleController.getCandidates);
router.get('/slots/:interviewerId', scheduleController.getSlots);

// POST routes
router.post('/schedule', scheduleController.scheduleInterview);

// PATCH routes
router.patch('/slots/:slotId/status', scheduleController.updateStatus);



router.post('/interviewers', scheduleController.createInterviewer);
router.post('/candidates', scheduleController.createCandidate);

module.exports = router;