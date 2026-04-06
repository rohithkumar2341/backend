const Application = require('../models/Application');
const Event = require('../models/Event');
const NGO = require('../models/NGO');
const Notification = require('../models/Notification'); // Will be fully integrated in Phase 4

exports.applyToEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const event = await Event.findById(eventId);
        
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        if (event.status !== 'open') return res.status(400).json({ success: false, message: 'Event is not open for applications' });
        if (event.volunteersApplied >= event.volunteersNeeded) {
            return res.status(400).json({ success: false, message: 'Event is already full' });
        }

        const existingApp = await Application.findOne({ eventId, volunteerId: req.user.userId });
        if (existingApp) return res.status(409).json({ success: false, message: 'Already applied to this event' });

        const application = new Application({
            eventId,
            volunteerId: req.user.userId,
            ngoId: event.ngoId,
            note: req.body.note || ''
        });

        await application.save();

        event.volunteersApplied += 1;
        await event.save();

        // Save Notification for NGO (Socket push will be added in Phase 4)
        // Wait till Phase 4 for Socket.io implementation

        res.status(201).json({ success: true, data: application });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ success: false, message: 'Already applied to this event' });
        }
        console.error('[Application Create Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.withdrawApplication = async (req, res) => {
    try {
        const application = await Application.findOne({ eventId: req.params.eventId, volunteerId: req.user.userId });
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
        
        if (application.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Cannot withdraw accepted/rejected applications' });
        }

        await Application.findByIdAndDelete(application._id);

        const event = await Event.findById(req.params.eventId);
        if (event && event.volunteersApplied > 0) {
            event.volunteersApplied -= 1;
            await event.save();
        }

        res.status(200).json({ success: true, message: 'Application withdrawn successfully' });
    } catch (error) {
        console.error('[Application Withdraw Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ volunteerId: req.user.userId })
            .populate({ path: 'eventId', select: 'title date location status ngoId', populate: { path: 'ngoId', select: 'organizationName logo' } })
            .sort({ appliedAt: -1 });
            
        res.status(200).json({ success: true, data: applications });
    } catch (error) {
        console.error('[Application Get My Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getEventApplicants = async (req, res) => {
    try {
        const ngo = await NGO.findOne({ userId: req.user.userId });
        const event = await Event.findById(req.params.eventId);
        
        if (!event || event.ngoId.toString() !== ngo._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const applicants = await Application.find({ eventId: req.params.eventId })
            .populate('volunteerId', 'name email profilePhoto skills bio')
            .sort({ appliedAt: -1 });

        res.status(200).json({ success: true, data: applicants });
    } catch (error) {
        console.error('[Application Get Event Applicants Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const ngo = await NGO.findOne({ userId: req.user.userId });
        const application = await Application.findById(req.params.applicationId);
        
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });
        
        if (application.ngoId.toString() !== ngo._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        application.status = status;
        await application.save();

        // Socket Notification Logic to be injected here in Phase 4

        res.status(200).json({ success: true, data: application });
    } catch (error) {
        console.error('[Application Update Status Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
