const mongoose = require('mongoose');

const communityPostSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['post', 'event', 'question', 'announcement', 'story'],
    required: true
  },
  title: String,
  content: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: [
      'general',
      'health',
      'social',
      'activities',
      'family',
      'caregiving',
      'technology',
      'finance',
      'housing'
    ],
    default: 'general'
  },
  tags: [String],
  images: [{
    filename: String,
    path: String,
    caption: String
  }],
  likes: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: { type: Date, default: Date.now }
  }],
  comments: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    timestamp: { type: Date, default: Date.now },
    edited: { type: Boolean, default: false },
    editedAt: Date
  }],
  shares: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: { type: Date, default: Date.now }
  }],
  visibility: {
    type: String,
    enum: ['public', 'friends', 'family', 'private'],
    default: 'public'
  },
  eventDetails: {
    date: Date,
    time: String,
    duration: Number,
    location: String,
    maxAttendees: Number,
    attendees: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      status: {
        type: String,
        enum: ['interested', 'going', 'not_going'],
        default: 'interested'
      },
      timestamp: { type: Date, default: Date.now }
    }]
  },
  isActive: { type: Boolean, default: true },
  reportedBy: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

communityPostSchema.index({ authorId: 1, createdAt: -1 });
communityPostSchema.index({ category: 1, createdAt: -1 });
communityPostSchema.index({ 'eventDetails.date': 1 });

module.exports = mongoose.model('CommunityPost', communityPostSchema);
