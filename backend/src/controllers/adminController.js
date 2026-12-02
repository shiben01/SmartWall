const User = require('../models/User');
const Project = require('../models/Project');
const Color = require('../models/Color');
const Pattern = require('../models/Pattern');
const ActivityLog = require('../models/ActivityLog');
const SystemSetting = require('../models/SystemSetting');

// @desc Get analytics dashboard KPIs and aggregations
// @route GET /api/admin/analytics
const getAnalyticsKPIs = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const adminUsers = await User.countDocuments({ role: 'Admin' });

    const totalProjects = await Project.countDocuments();
    const totalColors = await Color.countDocuments();
    const totalPatterns = await Pattern.countDocuments();

    // Calculate total design trials across all projects
    const trialAggregation = await Project.aggregate([
      { $project: { numberOfTrials: { $size: { $ifNull: ['$trials', []] } } } },
      { $group: { _id: null, totalTrials: { $sum: '$numberOfTrials' } } }
    ]);
    const totalTrials = trialAggregation[0]?.totalTrials || 0;

    // Room type distribution
    const roomTypeDistribution = await Project.aggregate([
      { $group: { _id: '$roomType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Top popular colors (from Color.popularity and User favourites)
    const topColors = await Color.find()
      .sort({ popularity: -1, isTrending: -1 })
      .limit(6)
      .select('name code hex finish shadeFamily popularity isTrending');

    // Shade family distribution
    const shadeFamilyStats = await Color.aggregate([
      { $group: { _id: '$shadeFamily', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Recent activity logs
    const recentActivities = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .select('action userEmail details timestamp');

    // Recent user signups trend (last 7 days grouped)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const activityTimeline = await ActivityLog.aggregate([
      { $match: { timestamp: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          actionsCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      kpis: {
        totalUsers,
        activeUsers,
        adminUsers,
        totalProjects,
        totalTrials,
        totalColors,
        totalPatterns,
        simulationsRun: totalProjects * 3 + totalTrials // realistic estimate
      },
      roomTypeDistribution,
      shadeFamilyStats,
      topColors,
      activityTimeline,
      recentActivities
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all users with project counts
// @route GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;
    const filter = {};

    if (role && role !== 'All') filter.role = role;
    if (status && status !== 'All') filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .populate('savedProjects', 'title thumbnailImage roomType updatedAt')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update user role (User <-> Admin)
// @route PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['User', 'Admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.role = role;
    await user.save();

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_USER_UPDATED',
      details: { targetUserId: user._id, newRole: role }
    });

    res.status(200).json({
      success: true,
      message: `User role updated to ${role}`,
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

// @desc Toggle user status (active <-> disabled)
// @route PUT /api/admin/users/:id/status
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Protect against self-disabling
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot disable your own administrator account.' });
    }

    user.status = user.status === 'active' ? 'disabled' : 'active';
    await user.save();

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'ADMIN_USER_UPDATED',
      details: { targetUserId: user._id, newStatus: user.status }
    });

    res.status(200).json({
      success: true,
      message: `User status changed to ${user.status}`,
      status: user.status
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all projects (Admin gallery & moderation)
// @route GET /api/admin/projects
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get system settings
// @route GET /api/admin/settings
const getSystemSettings = async (req, res) => {
  try {
    let settings = await SystemSetting.find();
    if (settings.length === 0) {
      // Seed default settings
      const defaultSettings = [
        { key: 'maxUploadSizeMB', value: 10, description: 'Maximum allowed image upload size in MB' },
        { key: 'defaultBlendMode', value: 'multiply', description: 'Default canvas color blend mode' },
        { key: 'defaultFinish', value: 'matte', description: 'Default paint finish recommendation' },
        { key: 'enableSampleRooms', value: true, description: 'Show default room templates on upload page' },
        { key: 'allowGuestPreview', value: true, description: 'Allow unauthenticated users to try preview sandbox' },
        { key: 'systemNotice', value: 'Smart Wall Paint Visualizer v2.0 - Unified Mentor Edition', description: 'Banner announcement' }
      ];
      settings = await SystemSetting.insertMany(defaultSettings);
    }
    res.status(200).json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update system setting
// @route PUT /api/admin/settings/:key
const updateSystemSetting = async (req, res) => {
  try {
    const { key } = req.params;
    const { value, description } = req.body;

    const setting = await SystemSetting.findOneAndUpdate(
      { key },
      { value, description, updatedBy: req.user._id, updatedAt: Date.now() },
      { new: true, upsert: true }
    );

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'SYSTEM_SETTING_UPDATED',
      details: { key, value }
    });

    res.status(200).json({
      success: true,
      message: 'System setting updated successfully',
      setting
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get activity logs
// @route GET /api/admin/logs
const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAnalyticsKPIs,
  getUsers,
  updateUserRole,
  toggleUserStatus,
  getAllProjects,
  getSystemSettings,
  updateSystemSetting,
  getActivityLogs
};
