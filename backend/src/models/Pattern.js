const mongoose = require('mongoose');

const PatternSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide pattern name'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Wallpaper', 'Textured Plaster', 'Brick & Stone', 'Wood & Shiplap', 'Geometric & Modern', 'Floral & Nature', 'Stripe'],
    default: 'Wallpaper'
  },
  imageUrl: {
    type: String,
    required: [true, 'Pattern requires an image URL or texture map']
  },
  thumbnailUrl: {
    type: String,
    default: ''
  },
  repeat: {
    type: String,
    enum: ['repeat', 'repeat-x', 'repeat-y', 'no-repeat'],
    default: 'repeat'
  },
  defaultScale: {
    type: Number,
    default: 1.0,
    min: 0.2,
    max: 5.0
  },
  blendMode: {
    type: String,
    enum: ['multiply', 'overlay', 'soft-light', 'normal'],
    default: 'multiply'
  },
  description: {
    type: String,
    default: ''
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Pattern', PatternSchema);
