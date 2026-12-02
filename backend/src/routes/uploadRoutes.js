const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { optionalAuth, protect, requireAdmin } = require('../middleware/auth');
const {
  uploadRoomImage,
  uploadPatternImage,
  getSampleRooms
} = require('../controllers/uploadController');

router.post('/room', optionalAuth, upload.single('image'), uploadRoomImage);
router.post('/pattern', protect, requireAdmin, upload.single('pattern'), uploadPatternImage);
router.get('/sample-rooms', getSampleRooms);

module.exports = router;
