const express = require('express');
const router = express.Router();
const {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  duplicateProject,
  deleteProject,
  addOrUpdateTrial
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .post(createProject)
  .get(getUserProjects);

router.route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post('/:id/duplicate', duplicateProject);
router.post('/:id/trials', addOrUpdateTrial);

module.exports = router;
