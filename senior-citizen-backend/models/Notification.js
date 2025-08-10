const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'medication_reminder',
      'appointment_reminder',
      'emergency_alert',
      'health_check',
      'family_message',
      'system_update',
      'service_reminder',
      'birthday_reminder'
    ],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  channels: [{
    type: { type: String, enum: ['email', 'sms', 'push', 'in_app'] },
    sent: { type: Boolean, default: false },
    delivered: { type: Boolean, default: false },
    failureReason: String
  }],
  scheduledFor: Date,
  sentAt: Date,
  read: { type: Boolean, default: false },
  readAt: Date,
  actionRequired: {
    type: Boolean,
    default: false
  },
  actionUrl: String,
  metadata: {
    relatedId: mongoose.Schema.Types.ObjectId,
    relatedType: String,
    customData: mongoose.Schema.Types.Mixed
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ scheduledFor: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
