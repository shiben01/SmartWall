const mongoose = require('mongoose');

const ColorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide paint color name'],
    trim: true
  },
  code: {
    type: String,
    trim: true,
    default: function() {
      return 'SW-' + Math.floor(1000 + Math.random() * 9000);
    }
  },
  hex: {
    type: String,
    required: [true, 'Please provide hex color code'],
    match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid hex color']
  },
  rgb: {
    r: { type: Number, min: 0, max: 255 },
    g: { type: Number, min: 0, max: 255 },
    b: { type: Number, min: 0, max: 255 }
  },
  finish: {
    type: String,
    enum: ['matte', 'eggshell', 'satin', 'semi-gloss', 'high-gloss'],
    default: 'matte'
  },
  category: {
    type: String,
    enum: ['Interior', 'Exterior', 'Designer Collection', 'Accent', 'All-Purpose'],
    default: 'Interior'
  },
  shadeFamily: {
    type: String,
    enum: ['Whites & Off-Whites', 'Neutrals & Beiges', 'Grays', 'Blues', 'Greens', 'Warm Yellows & Oranges', 'Reds & Corals', 'Darks & Charcoals', 'Pastels'],
    default: 'Neutrals & Beiges'
  },
  description: {
    type: String,
    default: ''
  },
  popularity: {
    type: Number,
    default: 0
  },
  isTrending: {
    type: Boolean,
    default: false
  },
  brandCollection: {
    type: String,
    default: 'SmartWall Signature'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-derive RGB from hex if not provided
ColorSchema.pre('save', function (next) {
  if (this.hex && (!this.rgb || !this.rgb.r)) {
    let hex = this.hex.replace('#', '');
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const num = parseInt(hex, 16);
    this.rgb = {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }
  next();
});

module.exports = mongoose.model('Color', ColorSchema);
