const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  genericName: String,
  dosage: {
    amount: String,
    unit: String
  },
  frequency: {
    timesPerDay: Number,
    specificTimes: [String], // ["08:00", "14:00", "20:00"]
    withFood: { type: Boolean, default: false }
  },
  duration: {
    startDate: Date,
    endDate: Date,
    ongoing: { type: Boolean, default: false }
  },
  prescribedBy: {
    name: String,
    contact: String,
    datePrescribed: Date
  },
  purpose: String,
  sideEffects: [String],
  instructions: String,
  inventory: {
    totalQuantity: Number,
    currentQuantity: Number,
    refillReminder: { type: Number, default: 7 } // days before running out
  },
  reminders: [{
    type: { type: String, enum: ['email', 'sms', 'push', 'call'] },
    time: String,
    enabled: { type: Boolean, default: true }
  }],
  status: {
    type: String,
    enum: ['active', 'discontinued', 'completed', 'on_hold'],
    default: 'active'
  },
  lastTaken: Date,
  adherence: {
    totalDoses: Number,
    takenDoses: Number,
    missedDoses: Number,
    adherenceRate: Number
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Medication', medicationSchema);
