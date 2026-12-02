const express = require('express');
const router = express.Router();
const {
  getAnalyticsKPIs,
  getUsers,
  updateUserRole,
  toggleUserStatus,
  getAllProjects,
  getSystemSettings,
  updateSystemSetting,
  getActivityLogs
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/auth');

router.use(protect, requireAdmin);

router.get('/analytics', getAnalyticsKPIs);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', toggleUserStatus);
router.get('/projects', getAllProjects);
router.get('/settings', getSystemSettings);
router.put('/settings/:key', updateSystemSetting);
router.get('/logs', getActivityLogs);

module.exports = router;
