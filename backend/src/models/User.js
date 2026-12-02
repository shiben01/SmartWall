const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  passwordHash: {
    type: String,
    required: [true, 'Please provide a password']
  },
  role: {
    type: String,
    enum: ['User', 'Admin'],
    default: 'User'
  },
  status: {
    type: String,
    enum: ['active', 'disabled'],
    default: 'active'
  },
  privileges: {
    canManageColors: { type: Boolean, default: false },
    canManagePatterns: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false },
    canViewAnalytics: { type: Boolean, default: false }
  },
  savedProjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }],
  favouriteColors: [{
    colorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Color' },
    name: String,
    hex: String,
    finish: String,
    addedAt: { type: Date, default: Date.now }
  }],
  favouritePatterns: [{
    patternId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pattern' },
    name: String,
    imageUrl: String,
    addedAt: { type: Date, default: Date.now }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

UserSchema.pre('save', async function (next) {
  if (this.role === 'Admin') {
    this.privileges = {
      canManageColors: true,
      canManagePatterns: true,
      canManageUsers: true,
      canViewAnalytics: true
    };
  }
  next();
});

module.exports = mongoose.model('User', UserSchema);
