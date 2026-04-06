const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');

// Volunteer Routes
router.post('/:eventId/apply', auth, role('volunteer'), applicationController.applyToEvent);
router.delete('/:eventId/withdraw', auth, role('volunteer'), applicationController.withdrawApplication);
router.get('/my', auth, role('volunteer'), applicationController.getMyApplications);

// NGO Routes
router.get('/event/:eventId', auth, role('ngo'), applicationController.getEventApplicants);
router.put('/:applicationId/status', auth, role('ngo'), applicationController.updateStatus);

module.exports = router;
