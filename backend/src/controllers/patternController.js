const Pattern = require('../models/Pattern');
const ActivityLog = require('../models/ActivityLog');

// @desc Get all patterns
// @route GET /api/patterns
const getPatterns = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    const patterns = await Pattern.find(filter).sort({ isFeatured: -1, name: 1 });
    res.status(200).json({
      success: true,
      count: patterns.length,
      patterns
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get pattern by ID
// @route GET /api/patterns/:id
const getPatternById = async (req, res) => {
  try {
    const pattern = await Pattern.findById(req.params.id);
    if (!pattern) {
      return res.status(404).json({ success: false, message: 'Pattern not found.' });
    }
    res.status(200).json({ success: true, pattern });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create pattern (Admin)
// @route POST /api/patterns
const createPattern = async (req, res) => {
  try {
    const { name, category, imageUrl, thumbnailUrl, repeat, defaultScale, blendMode, description, isFeatured } = req.body;

    if (!name || !imageUrl) {
      return res.status(400).json({ success: false, message: 'Pattern name and image URL are required.' });
    }

    const pattern = await Pattern.create({
      name,
      category: category || 'Wallpaper',
      imageUrl,
      thumbnailUrl: thumbnailUrl || imageUrl,
      repeat: repeat || 'repeat',
      defaultScale: defaultScale || 1.0,
      blendMode: blendMode || 'multiply',
      description: description || '',
      isFeatured: !!isFeatured
    });

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_PATTERN_CREATED',
      details: { patternId: pattern._id, name: pattern.name }
    });

    res.status(201).json({
      success: true,
      message: 'Pattern created successfully',
      pattern
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update pattern (Admin)
// @route PUT /api/patterns/:id
const updatePattern = async (req, res) => {
  try {
    let pattern = await Pattern.findById(req.params.id);
    if (!pattern) {
      return res.status(404).json({ success: false, message: 'Pattern not found.' });
    }

    const { name, category, imageUrl, thumbnailUrl, repeat, defaultScale, blendMode, description, isFeatured } = req.body;

    if (name) pattern.name = name;
    if (category) pattern.category = category;
    if (imageUrl) pattern.imageUrl = imageUrl;
    if (thumbnailUrl) pattern.thumbnailUrl = thumbnailUrl;
    if (repeat) pattern.repeat = repeat;
    if (defaultScale !== undefined) pattern.defaultScale = defaultScale;
    if (blendMode) pattern.blendMode = blendMode;
    if (description !== undefined) pattern.description = description;
    if (isFeatured !== undefined) pattern.isFeatured = isFeatured;

    await pattern.save();

    res.status(200).json({
      success: true,
      message: 'Pattern updated successfully',
      pattern
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete pattern (Admin)
// @route DELETE /api/patterns/:id
const deletePattern = async (req, res) => {
  try {
    const pattern = await Pattern.findById(req.params.id);
    if (!pattern) {
      return res.status(404).json({ success: false, message: 'Pattern not found.' });
    }

    await Pattern.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Pattern deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPatterns,
  getPatternById,
  createPattern,
  updatePattern,
  deletePattern
};
