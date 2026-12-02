const Color = require('../models/Color');
const ActivityLog = require('../models/ActivityLog');

// @desc Get all colors with optional filtering
// @route GET /api/colors
const getColors = async (req, res) => {
  try {
    const { category, shadeFamily, finish, search, trending } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (shadeFamily && shadeFamily !== 'All') {
      filter.shadeFamily = shadeFamily;
    }
    if (finish && finish !== 'All') {
      filter.finish = finish;
    }
    if (trending === 'true') {
      filter.isTrending = true;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { hex: { $regex: search, $options: 'i' } }
      ];
    }

    const colors = await Color.find(filter).sort({ popularity: -1, name: 1 });
    res.status(200).json({
      success: true,
      count: colors.length,
      colors
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get color by ID
// @route GET /api/colors/:id
const getColorById = async (req, res) => {
  try {
    const color = await Color.findById(req.params.id);
    if (!color) {
      return res.status(404).json({ success: false, message: 'Color not found.' });
    }
    res.status(200).json({ success: true, color });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create new color (Admin)
// @route POST /api/colors
const createColor = async (req, res) => {
  try {
    const { name, code, hex, finish, category, shadeFamily, description, isTrending } = req.body;

    if (!name || !hex) {
      return res.status(400).json({ success: false, message: 'Name and hex code are required.' });
    }

    const color = await Color.create({
      name,
      code,
      hex,
      finish: finish || 'matte',
      category: category || 'Interior',
      shadeFamily: shadeFamily || 'Neutrals & Beiges',
      description: description || '',
      isTrending: !!isTrending
    });

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_COLOR_CREATED',
      details: { colorId: color._id, name: color.name, hex: color.hex }
    });

    res.status(201).json({
      success: true,
      message: 'Color added successfully',
      color
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update color (Admin)
// @route PUT /api/colors/:id
const updateColor = async (req, res) => {
  try {
    let color = await Color.findById(req.params.id);
    if (!color) {
      return res.status(404).json({ success: false, message: 'Color not found.' });
    }

    const { name, code, hex, finish, category, shadeFamily, description, isTrending, popularity } = req.body;

    if (name) color.name = name;
    if (code) color.code = code;
    if (hex) color.hex = hex;
    if (finish) color.finish = finish;
    if (category) color.category = category;
    if (shadeFamily) color.shadeFamily = shadeFamily;
    if (description !== undefined) color.description = description;
    if (isTrending !== undefined) color.isTrending = isTrending;
    if (popularity !== undefined) color.popularity = popularity;

    await color.save();

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_COLOR_UPDATED',
      details: { colorId: color._id, name: color.name }
    });

    res.status(200).json({
      success: true,
      message: 'Color updated successfully',
      color
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete color (Admin)
// @route DELETE /api/colors/:id
const deleteColor = async (req, res) => {
  try {
    const color = await Color.findById(req.params.id);
    if (!color) {
      return res.status(404).json({ success: false, message: 'Color not found.' });
    }

    await Color.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_COLOR_DELETED',
      details: { colorId: color._id, name: color.name }
    });

    res.status(200).json({
      success: true,
      message: 'Color deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getColors,
  getColorById,
  createColor,
  updateColor,
  deleteColor
};
