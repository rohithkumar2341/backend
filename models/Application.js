const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  eventId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ngoId:       { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', required: true },
  status:      { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  note:        { type: String, default: '' },           // optional message from volunteer
  appliedAt:   { type: Date, default: Date.now },
});

// Prevent duplicate applications
ApplicationSchema.index({ eventId: 1, volunteerId: 1 }, { unique: true });

module.exports = mongoose.model('Application', ApplicationSchema);
