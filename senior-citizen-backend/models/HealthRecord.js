const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['vitals', 'medication', 'appointment', 'symptom', 'emergency'],
    required: true
  },
  vitals: {
    bloodPressure: {
      systolic: Number,
      diastolic: Number
    },
    heartRate: Number,
    temperature: Number,
    oxygenSaturation: Number,
    weight: Number,
    height: Number,
    bmi: Number
  },
  medication: {
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date,
    prescribedBy: String,
    notes: String
  },
  appointment: {
    doctorName: String,
    specialty: String,
    date: Date,
    time: String,
    location: String,
    purpose: String,
    notes: String
  },
  symptom: {
    description: String,
    severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
    duration: String,
    triggers: [String],
    reliefMeasures: [String]
  },
  emergency: {
    type: String,
    description: String,
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    resolved: { type: Boolean, default: false }
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: String,
  attachments: [{
    filename: String,
    path: String,
    mimetype: String
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
