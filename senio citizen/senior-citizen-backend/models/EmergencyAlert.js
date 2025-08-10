const mongoose = require('mongoose');

const emergencyAlertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['fall', 'medical', 'fire', 'intruder', 'panic', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'high'
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  message: String,
  isActive: { type: Boolean, default: true },
  respondedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    responseType: {
      type: String,
      enum: ['acknowledged', 'on_way', 'resolved', 'escalated']
    },
    timestamp: { type: Date, default: Date.now },
    notes: String
  }],
  notificationsSent: [{
    type: { type: String, enum: ['email', 'sms', 'push', 'call'] },
    recipient: String,
    status: { type: String, enum: ['sent', 'delivered', 'failed'] },
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('EmergencyAlert', emergencyAlertSchema);
