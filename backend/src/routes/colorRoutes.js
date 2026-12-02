const express = require('express');
const router = express.Router();
const {
  getColors,
  getColorById,
  createColor,
  updateColor,
  deleteColor
} = require('../controllers/colorController');
const { protect, requireAdmin } = require('../middleware/auth');

router.route('/')
  .get(getColors)
  .post(protect, requireAdmin, createColor);

router.route('/:id')
  .get(getColorById)
  .put(protect, requireAdmin, updateColor)
  .delete(protect, requireAdmin, deleteColor);

module.exports = router;
