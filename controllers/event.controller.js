const Event = require('../models/Event');
const NGO = require('../models/NGO');

exports.createEvent = async (req, res) => {
    try {
        const ngo = await NGO.findOne({ userId: req.user.userId });
        if (!ngo) {
            return res.status(404).json({ success: false, message: 'NGO profile not found' });
        }

        const { title, description, category, location, date, volunteersNeeded, tags } = req.body;
        
        let imageUrl = '';
        if (req.file) {
            // Mocking cloudinary
            imageUrl = `https://mock-image-server.com/event_${Date.now()}.jpg`;
        }

        const event = new Event({
            ngoId: ngo._id,
            title,
            description,
            category,
            location,
            date,
            volunteersNeeded,
            tags,
            image: imageUrl
        });

        await event.save();
        res.status(201).json({ success: true, data: event });
    } catch (error) {
        console.error('[Event Create Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getEvents = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const events = await Event.find({ status: 'open' })
            .populate('ngoId', 'organizationName logo location')
            .sort({ date: 1 })
            .skip(skip)
            .limit(limit);
            
        const total = await Event.countDocuments({ status: 'open' });

        res.status(200).json({ 
            success: true, 
            data: events,
            pagination: { total, page, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        console.error('[Event Get All Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.searchEvents = async (req, res) => {
    try {
        const { q, category, location, date } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const filter = { status: 'open' };

        if (q) filter.$text = { $search: q };
        if (category) filter.category = category;
        if (location) filter.location = { $regex: location, $options: 'i' };
        if (date) filter.date = { $gte: new Date(date) };

        const events = await Event.find(filter)
            .populate('ngoId', 'organizationName logo location')
            .sort({ date: 1 })
            .skip(skip)
            .limit(limit);
            
        const total = await Event.countDocuments(filter);

        res.status(200).json({ 
            success: true, 
            data: events,
            pagination: { total, page, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        console.error('[Event Search Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId)
            .populate('ngoId', 'organizationName description logo website');
            
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        
        res.status(200).json({ success: true, data: event });
    } catch (error) {
        console.error('[Event GetById Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const ngo = await NGO.findOne({ userId: req.user.userId });
        if (!ngo) return res.status(404).json({ success: false, message: 'NGO profile not found' });

        const event = await Event.findById(req.params.eventId);
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        
        if (event.ngoId.toString() !== ngo._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized to edit this event' });
        }
        
        if (event.status !== 'open') {
            return res.status(400).json({ success: false, message: 'Cannot edit an event that is closed or completed' });
        }

        const updated = await Event.findByIdAndUpdate(req.params.eventId, req.body, { new: true });
        res.status(200).json({ success: true, data: updated });
    } catch (error) {
        console.error('[Event Update Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const ngo = await NGO.findOne({ userId: req.user.userId });
        const event = await Event.findById(req.params.eventId);
        
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        
        if (event.ngoId.toString() !== ngo._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized to delete this event' });
        }

        if (event.volunteersApplied > 0) {
            return res.status(400).json({ success: false, message: 'Cannot delete event with pending or accepted applications' });
        }

        await Event.findByIdAndDelete(req.params.eventId);
        res.status(200).json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
        console.error('[Event Delete Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getNGOEvents = async (req, res) => {
    try {
        const events = await Event.find({ ngoId: req.params.ngoId }).sort({ date: -1 });
        res.status(200).json({ success: true, data: events });
    } catch (error) {
        console.error('[Event Get NGO Events Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateEventStatus = async (req, res) => {
    try {
        const ngo = await NGO.findOne({ userId: req.user.userId });
        const event = await Event.findById(req.params.eventId);
        
        if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
        
        if (event.ngoId.toString() !== ngo._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        event.status = req.body.status;
        await event.save();
        res.status(200).json({ success: true, data: event });
    } catch (error) {
        console.error('[Event Update Status Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
