const mongoose = require('mongoose');

const RegionSelectionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, default: 'Wall Region' },
  type: { type: String, enum: ['polygon', 'brush'], default: 'polygon' },
  // For polygon: array of {x, y} coordinate pairs (normalized 0-1 or pixel)
  points: [{
    x: { type: Number, required: true },
    y: { type: Number, required: true }
  }],
  // For brush strokes: array of stroke paths
  strokes: [{
    points: [{ x: Number, y: Number }],
    radius: { type: Number, default: 25 },
    mode: { type: String, enum: ['paint', 'erase'], default: 'paint' }
  }],
  color: { type: String, default: '#4A90E2' },
  area: { type: Number, default: 0 }
}, { _id: false });

const LayerAssignmentSchema = new mongoose.Schema({
  regionId: { type: String, required: true },
  colorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Color', default: null },
  customColor: {
    name: { type: String, default: 'Custom Shade' },
    hex: { type: String, default: '#3F51B5' },
    rgb: { r: Number, g: Number, b: Number },
    finish: { type: String, enum: ['matte', 'eggshell', 'satin', 'semi-gloss', 'high-gloss'], default: 'matte' },
    opacity: { type: Number, default: 0.85, min: 0.1, max: 1.0 },
    brightness: { type: Number, default: 1.0, min: 0.5, max: 1.5 }
  },
  patternId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pattern', default: null },
  patternSettings: {
    scale: { type: Number, default: 1.0 },
    repeat: { type: String, default: 'repeat' },
    opacity: { type: Number, default: 0.9 }
  },
  blendMode: {
    type: String,
    enum: ['multiply', 'overlay', 'soft-light', 'hard-light', 'color', 'normal'],
    default: 'multiply'
  }
}, { _id: false });

const DesignTrialSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, default: 'Trial A' },
  layers: [LayerAssignmentSchema],
  previewImage: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a project title'],
    trim: true,
    maxlength: 120,
    default: 'My Room Paint Preview'
  },
  roomType: {
    type: String,
    enum: ['living-room', 'bedroom', 'kitchen', 'dining-room', 'office', 'bathroom', 'exterior', 'other'],
    default: 'living-room'
  },
  originalImage: {
    type: String,
    required: [true, 'Project requires an original room photo URL']
  },
  thumbnailImage: {
    type: String,
    default: ''
  },
  imageDimensions: {
    width: { type: Number, default: 1280 },
    height: { type: Number, default: 720 }
  },
  wallSelection: {
    regions: [RegionSelectionSchema],
    maskDataUrl: { type: String, default: '' } // optional cached base64 mask
  },
  trials: [DesignTrialSchema],
  activeTrialId: {
    type: String,
    default: 'trial-1'
  },
  finalExportUrl: {
    type: String,
    default: ''
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

ProjectSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Project', ProjectSchema);
