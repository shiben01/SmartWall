const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  toggleFavouriteColor,
  toggleFavouritePattern
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/favourites/colors', protect, toggleFavouriteColor);
router.post('/favourites/patterns', protect, toggleFavouritePattern);

module.exports = router;
