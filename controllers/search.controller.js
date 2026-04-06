const Event = require('../models/Event');
const NGO = require('../models/NGO');

exports.globalSearch = async (req, res) => {
    try {
        const { q = '', type = 'all' } = req.query;

        let events = [];
        let ngos = [];

        if (type === 'event' || type === 'all') {
            const eventFilter = { status: 'open' };
            if (q) {
                eventFilter.$text = { $search: q };
            }
            events = await Event.find(eventFilter)
                .populate('ngoId', 'organizationName logo location')
                .limit(20);
        }

        if (type === 'ngo' || type === 'all') {
            const ngoFilter = {};
            if (q) {
                ngoFilter.organizationName = { $regex: q, $options: 'i' };
            }
            ngos = await NGO.find(ngoFilter).limit(20);
        }

        res.status(200).json({
            success: true,
            data: {
                events,
                ngos
            }
        });
    } catch (error) {
        console.error('[Search Controller Error]', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
