const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['volunteer', 'ngo'], required: true },
    profilePhoto: { type: String, default: '' },       // Cloudinary URL (mocked)
    bio:          { type: String, default: '' },
    skills:       { type: [String], default: [] },     // volunteers only
    location:     { type: String, default: '' },
    followedNGOs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'NGO' }],
    refreshToken: { type: String, default: '' },       // stored for rotation
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
