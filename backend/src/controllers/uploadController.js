const path = require('path');
const ActivityLog = require('../models/ActivityLog');

// @desc Upload room image
// @route POST /api/upload/room
const uploadRoomImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file (JPG or PNG).' });
    }

    const filename = req.file.filename || req.file.originalname;
    const relativeUrl = req.file.buffer
      ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
      : `/uploads/${req.file.filename}`;

    if (req.user) {
      await ActivityLog.create({
        userId: req.user._id,
        userEmail: req.user.email,
        action: 'IMAGE_UPLOAD',
        details: { filename, size: req.file.size }
      });
    }

    res.status(200).json({
      success: true,
      message: 'Room image uploaded successfully',
      imageUrl: relativeUrl,
      filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Upload pattern texture
// @route POST /api/upload/pattern
const uploadPatternImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a pattern texture image.' });
    }

    const filename = req.file.filename || req.file.originalname;
    const relativeUrl = req.file.buffer
      ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
      : `/uploads/${req.file.filename}`;

    res.status(200).json({
      success: true,
      message: 'Pattern image uploaded successfully',
      imageUrl: relativeUrl,
      filename
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get pre-bundled sample room templates
// @route GET /api/upload/sample-rooms
const getSampleRooms = (req, res) => {
  const sampleRooms = [
    {
      id: 'sample-living',
      title: 'Modern Minimalist Living Room',
      roomType: 'living-room',
      imageUrl: '/samples/sample-living-room.jpg',
      presetRegions: [
        {
          id: 'reg-living-main',
          name: 'Main Accent Wall',
          type: 'polygon',
          points: [
            { x: 0.18, y: 0.12 },
            { x: 0.82, y: 0.12 },
            { x: 0.82, y: 0.82 },
            { x: 0.18, y: 0.82 }
          ]
        }
      ]
    },
    {
      id: 'sample-bedroom',
      title: 'Serene Master Bedroom',
      roomType: 'bedroom',
      imageUrl: '/samples/sample-bedroom.jpg',
      presetRegions: [
        {
          id: 'reg-bed-headboard',
          name: 'Headboard Wall',
          type: 'polygon',
          points: [
            { x: 0.10, y: 0.15 },
            { x: 0.90, y: 0.15 },
            { x: 0.90, y: 0.85 },
            { x: 0.10, y: 0.85 }
          ]
        }
      ]
    },
    {
      id: 'sample-kitchen',
      title: 'Contemporary Open Kitchen & Dining',
      roomType: 'kitchen',
      imageUrl: '/samples/sample-kitchen.jpg',
      presetRegions: [
        {
          id: 'reg-kitchen-back',
          name: 'Dining Feature Wall',
          type: 'polygon',
          points: [
            { x: 0.25, y: 0.10 },
            { x: 0.75, y: 0.10 },
            { x: 0.75, y: 0.75 },
            { x: 0.25, y: 0.75 }
          ]
        }
      ]
    }
  ];

  res.status(200).json({
    success: true,
    sampleRooms
  });
};

module.exports = {
  uploadRoomImage,
  uploadPatternImage,
  getSampleRooms
};
