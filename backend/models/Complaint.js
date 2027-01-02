const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['roads', 'waste', 'streetlights', 'water', 'drainage', 'other'],
      default: 'other',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['submitted', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed'],
      default: 'submitted',
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    address: { type: String, default: '' },
    beforeImage: { type: String, default: null }, // e.g., /uploads/filename.jpg
    afterImage: { type: String, default: null },

    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedWorker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    resolutionNote: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },

    // Feedback from citizen
    rating: { type: Number, min: 1, max: 5, default: null },
    feedback: { type: String, default: '' },

    // Placeholders for Phase 3 (AI/ML)
    aiCategory: { type: String, default: null },
    isDuplicate: { type: Boolean, default: false },
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', default: null },
    aiVerificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'flagged', null],
      default: null,
    },
  },
  { timestamps: true }
);

complaintSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Complaint', complaintSchema);