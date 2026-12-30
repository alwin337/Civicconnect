const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['citizen', 'admin', 'officer', 'worker'],
      default: 'citizen',
    },
    // Used mainly for officers and field workers
    department: {
      type: String,
      enum: ['roads', 'waste', 'streetlights', 'water', 'drainage', 'other', null],
      default: null,
    },
    // Used for field worker allocation in later phases
    isAvailable: { type: Boolean, default: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [76.2673, 9.9312] }, // [lng, lat]
    },
  },
  { timestamps: true }
);

userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);