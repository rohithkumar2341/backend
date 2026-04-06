const express = require('express');
const router = express.Router();
const eventController = require('../controllers/event.controller');
const auth = require('../middleware/auth.middleware');
const role = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');

// Public/Read Routes
router.get('/', eventController.getEvents);
router.get('/search', eventController.searchEvents);
router.get('/:eventId', eventController.getEventById);

// Protected NGO-only Routes
router.post('/', auth, role('ngo'), upload.single('image'), eventController.createEvent);
router.put('/:eventId', auth, role('ngo'), eventController.updateEvent);
router.delete('/:eventId', auth, role('ngo'), eventController.deleteEvent);
router.patch('/:eventId/status', auth, role('ngo'), eventController.updateEventStatus);

// Auth reading routes
router.get('/ngo/:ngoId', auth, eventController.getNGOEvents);

module.exports = router;
