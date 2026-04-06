const mongoose = require('mongoose');

const NGOSchema = new mongoose.Schema(
  {
    userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    organizationName: { type: String, required: true },
    description:      { type: String, default: '' },
    website:          { type: String, default: '' },
    category:         { type: String, default: '' },   // Education, Health, Environment...
    location:         { type: String, default: '' },
    logo:             { type: String, default: '' },   // Cloudinary URL (mocked)
    isVerified:       { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NGO', NGOSchema);
