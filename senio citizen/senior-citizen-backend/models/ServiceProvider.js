const mongoose = require('mongoose');

const serviceProviderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: [
      'doctor',
      'nurse',
      'caregiver',
      'therapist',
      'pharmacy',
      'grocery',
      'transport',
      'housekeeping',
      'meal_delivery',
      'home_repair',
      'technology_support',
      'financial_advisor',
      'legal_services',
      'other'
    ],
    required: true
  },
  specialty: String,
  contact: {
    phone: String,
    email: String,
    website: String
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'USA' }
  },
  location: {
    latitude: Number,
    longitude: Number
  },
  services: [{
    name: String,
    description: String,
    price: Number,
    duration: Number,
    availability: String
  }],
  credentials: {
    license: String,
    certifications: [String],
    insuranceAccepted: [String],
    yearsOfExperience: Number
  },
  ratings: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: { type: Number, min: 1, max: 5 },
    review: String,
    timestamp: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 0 },
  totalRatings: { type: Number, default: 0 },
  availability: {
    days: [String],
    hours: {
      start: String,
      end: String
    },
    emergencyAvailable: { type: Boolean, default: false }
  },
  languages: [String],
  acceptsInsurance: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

serviceProviderSchema.index({ type: 1, location: '2dsphere' });
serviceProviderSchema.index({ 'address.city': 1, type: 1 });

module.exports = mongoose.model('ServiceProvider', serviceProviderSchema);
