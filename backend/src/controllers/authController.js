const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/jwt');

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

// @desc Register user
// @route POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    if (cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
    }

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email address already exists.' });
    }

    // Check if this is the first user; if so, make them Admin automatically
    const userCount = await User.countDocuments();
    const assignedRole = userCount === 0 ? 'Admin' : (role === 'Admin' ? 'Admin' : 'User');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: assignedRole
    });

    const token = generateToken(user._id);

    try {
      await ActivityLog.create({
        userId: user._id,
        userEmail: user.email,
        action: 'USER_REGISTER',
        details: { role: user.role }
      });
    } catch (logErr) {
      console.warn('ActivityLog write warning during register:', logErr.message);
    }

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        privileges: user.privileges,
        favouriteColors: user.favouriteColors,
        favouritePatterns: user.favouritePatterns
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during registration.' });
  }
};

// @desc Login user
// @route POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!cleanEmail || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password credentials.' });
    }

    if (user.status === 'disabled') {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password credentials.' });
    }

    const token = generateToken(user._id);

    try {
      await ActivityLog.create({
        userId: user._id,
        userEmail: user.email,
        action: 'USER_LOGIN',
        details: { role: user.role }
      });
    } catch (logErr) {
      console.warn('ActivityLog write warning during login:', logErr.message);
    }

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        privileges: user.privileges,
        favouriteColors: user.favouriteColors,
        favouritePatterns: user.favouritePatterns
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during login.' });
  }
};

// @desc Get current user profile
// @route GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update profile
// @route PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, password } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Toggle favourite color
// @route POST /api/auth/favourites/colors
const toggleFavouriteColor = async (req, res) => {
  try {
    const { colorId, name, hex, finish } = req.body;
    const user = await User.findById(req.user._id);

    const existingIndex = user.favouriteColors.findIndex(
      (c) => (c.colorId && c.colorId.toString() === colorId) || c.hex === hex
    );

    if (existingIndex > -1) {
      user.favouriteColors.splice(existingIndex, 1);
      await user.save();
      return res.status(200).json({
        success: true,
        message: 'Color removed from favourites',
        isFavourite: false,
        favouriteColors: user.favouriteColors
      });
    } else {
      user.favouriteColors.push({ colorId, name, hex, finish });
      await user.save();
      await ActivityLog.create({
        userId: user._id,
        userEmail: user.email,
        action: 'FAVOURITE_COLOR_ADDED',
        details: { colorName: name, hex }
      });
      return res.status(200).json({
        success: true,
        message: 'Color saved to favourites',
        isFavourite: true,
        favouriteColors: user.favouriteColors
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Toggle favourite pattern
// @route POST /api/auth/favourites/patterns
const toggleFavouritePattern = async (req, res) => {
  try {
    const { patternId, name, imageUrl } = req.body;
    const user = await User.findById(req.user._id);

    const existingIndex = user.favouritePatterns.findIndex(
      (p) => (p.patternId && p.patternId.toString() === patternId) || p.imageUrl === imageUrl
    );

    if (existingIndex > -1) {
      user.favouritePatterns.splice(existingIndex, 1);
      await user.save();
      return res.status(200).json({
        success: true,
        message: 'Pattern removed from favourites',
        isFavourite: false,
        favouritePatterns: user.favouritePatterns
      });
    } else {
      user.favouritePatterns.push({ patternId, name, imageUrl });
      await user.save();
      await ActivityLog.create({
        userId: user._id,
        userEmail: user.email,
        action: 'FAVOURITE_PATTERN_ADDED',
        details: { patternName: name }
      });
      return res.status(200).json({
        success: true,
        message: 'Pattern saved to favourites',
        isFavourite: true,
        favouritePatterns: user.favouritePatterns
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  toggleFavouriteColor,
  toggleFavouritePattern
};
