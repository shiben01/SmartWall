const express = require('express');
const router = express.Router();
const {
  getPatterns,
  getPatternById,
  createPattern,
  updatePattern,
  deletePattern
} = require('../controllers/patternController');
const { protect, requireAdmin } = require('../middleware/auth');

router.route('/')
  .get(getPatterns)
  .post(protect, requireAdmin, createPattern);

router.route('/:id')
  .get(getPatternById)
  .put(protect, requireAdmin, updatePattern)
  .delete(protect, requireAdmin, deletePattern);

module.exports = router;
