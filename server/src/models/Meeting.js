const mongoose = require('mongoose');

const actionItemSchema = new mongoose.Schema({
  text: String,
  assignee: String,
  dueDate: String,
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const meetingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['scheduled', 'recording', 'processing', 'completed'],
    default: 'scheduled'
  },
  duration: Number,
  participants: [String],
  transcript: [
    {
      speaker: String,
      text: String,
      timestamp: Number,
      confidence: Number
    }
  ],
  summary: String,
  actionItems: [actionItemSchema],
  keywords: [String],
  sentiment: {
    type: String,
    enum: ['positive', 'neutral', 'negative']
  },
  startedAt: Date,
  endedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

meetingSchema.index({ userId: 1, createdAt: -1 });
meetingSchema.index({ title: 'text', summary: 'text', keywords: 'text' });

module.exports = mongoose.model('Meeting', meetingSchema);
