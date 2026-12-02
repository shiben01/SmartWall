const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  userEmail: {
    type: String,
    default: 'Anonymous'
  },
  action: {
    type: String,
    required: true,
    enum: [
      'USER_REGISTER',
      'USER_LOGIN',
      'IMAGE_UPLOAD',
      'WALL_SELECTION_SAVED',
      'DESIGN_TRIAL_CREATED',
      'PROJECT_SAVED',
      'PROJECT_DOWNLOADED',
      'FAVOURITE_COLOR_ADDED',
      'FAVOURITE_PATTERN_ADDED',
      'ADMIN_COLOR_CREATED',
      'ADMIN_COLOR_UPDATED',
      'ADMIN_COLOR_DELETED',
      'ADMIN_PATTERN_CREATED',
      'ADMIN_USER_UPDATED',
      'SYSTEM_SETTING_UPDATED'
    ]
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
