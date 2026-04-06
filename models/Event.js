const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    ngoId:             { type: mongoose.Schema.Types.ObjectId, ref: 'NGO', required: true },
    title:             { type: String, required: true },
    description:       { type: String, required: true },
    category:          { type: String, required: true },
    location:          { type: String, required: true },
    date:              { type: Date, required: true },
    volunteersNeeded:  { type: Number, required: true, min: 1 },
    volunteersApplied: { type: Number, default: 0 },
    image:             { type: String, default: '' },  // Cloudinary URL (mocked)
    tags:              { type: [String], default: [] },
    status:            { type: String, enum: ['open', 'closed', 'completed'], default: 'open' },
  },
  { timestamps: true }
);

// Full-text search index
EventSchema.index({ title: 'text', description: 'text', tags: 'text' });
// Filter index
EventSchema.index({ category: 1, location: 1, date: 1, status: 1 });

module.exports = mongoose.model('Event', EventSchema);
