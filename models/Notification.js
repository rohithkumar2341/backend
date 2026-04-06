const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['application_accepted', 'application_rejected', 'new_application', 'new_event', 'new_message', 'system'],
      required: true,
    },
    title:     { type: String, required: true },
    body:      { type: String, required: true },
    relatedId: { type: mongoose.Schema.Types.ObjectId, default: null }, // eventId or convId
    isRead:    { type: Boolean, default: false },
  },
  { timestamps: true }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
