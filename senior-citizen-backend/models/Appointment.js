const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['medical', 'therapy', 'social', 'family', 'other'],
    required: true
  },
  title: String,
  description: String,
  provider: {
    name: String,
    specialty: String,
    phone: String,
    email: String,
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String
    }
  },
  dateTime: {
    type: Date,
    required: true
  },
  duration: { type: Number, default: 30 }, // in minutes
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'],
    default: 'scheduled'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  reminders: [{
    type: { type: String, enum: ['email', 'sms', 'push'] },
    time: Date,
    sent: { type: Boolean, default: false }
  }],
  notes: String,
  attachments: [{
    filename: String,
    path: String,
    mimetype: String
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Appointment', appointmentSchema);
