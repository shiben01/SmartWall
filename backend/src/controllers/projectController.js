const Project = require('../models/Project');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// @desc Create a new project
// @route POST /api/projects
const createProject = async (req, res) => {
  try {
    const {
      title,
      roomType,
      originalImage,
      thumbnailImage,
      imageDimensions,
      wallSelection,
      trials,
      activeTrialId
    } = req.body;

    if (!originalImage) {
      return res.status(400).json({ success: false, message: 'Original room image is required.' });
    }

    const defaultTrials = trials && trials.length > 0 ? trials : [
      {
        id: 'trial-1',
        name: 'Trial 1 (Classic)',
        layers: [],
        previewImage: thumbnailImage || originalImage
      }
    ];

    const project = await Project.create({
      userId: req.user._id,
      title: title || 'My Painted Room',
      roomType: roomType || 'living-room',
      originalImage,
      thumbnailImage: thumbnailImage || originalImage,
      imageDimensions: imageDimensions || { width: 1280, height: 720 },
      wallSelection: wallSelection || { regions: [] },
      trials: defaultTrials,
      activeTrialId: activeTrialId || 'trial-1'
    });

    // Link project to user
    await User.findByIdAndUpdate(req.user._id, {
      $push: { savedProjects: project._id }
    });

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'PROJECT_SAVED',
      details: { projectId: project._id, title: project.title }
    });

    res.status(201).json({
      success: true,
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get all projects for logged-in user
// @route GET /api/projects
const getUserProjects = async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user._id })
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single project by ID
// @route GET /api/projects/:id
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Verify ownership or admin
    if (project.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to access this project.' });
    }

    res.status(200).json({
      success: true,
      project
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update an existing project
// @route PUT /api/projects/:id
const updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this project.' });
    }

    const {
      title,
      roomType,
      wallSelection,
      trials,
      activeTrialId,
      thumbnailImage,
      finalExportUrl
    } = req.body;

    if (title) project.title = title;
    if (roomType) project.roomType = roomType;
    if (wallSelection) project.wallSelection = wallSelection;
    if (trials) project.trials = trials;
    if (activeTrialId) project.activeTrialId = activeTrialId;
    if (thumbnailImage) project.thumbnailImage = thumbnailImage;
    if (finalExportUrl) project.finalExportUrl = finalExportUrl;

    project.updatedAt = Date.now();
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Duplicate project
// @route POST /api/projects/:id/duplicate
const duplicateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to duplicate this project.' });
    }

    const duplicated = await Project.create({
      userId: req.user._id,
      title: `${project.title} (Copy)`,
      roomType: project.roomType,
      originalImage: project.originalImage,
      thumbnailImage: project.thumbnailImage,
      imageDimensions: project.imageDimensions,
      wallSelection: project.wallSelection,
      trials: project.trials,
      activeTrialId: project.activeTrialId
    });

    await User.findByIdAndUpdate(req.user._id, {
      $push: { savedProjects: duplicated._id }
    });

    res.status(201).json({
      success: true,
      message: 'Project duplicated successfully',
      project: duplicated
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete project
// @route DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    if (project.userId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this project.' });
    }

    await Project.findByIdAndDelete(req.params.id);

    await User.findByIdAndUpdate(project.userId, {
      $pull: { savedProjects: project._id }
    });

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Add or update trial in project
// @route POST /api/projects/:id/trials
const addOrUpdateTrial = async (req, res) => {
  try {
    const { trial } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const existingIndex = project.trials.findIndex(t => t.id === trial.id);
    if (existingIndex > -1) {
      project.trials[existingIndex] = trial;
    } else {
      project.trials.push(trial);
    }

    project.activeTrialId = trial.id;
    await project.save();

    await ActivityLog.create({
      userId: req.user._id,
      userEmail: req.user.email,
      action: 'DESIGN_TRIAL_CREATED',
      details: { projectId: project._id, trialName: trial.name }
    });

    res.status(200).json({
      success: true,
      trials: project.trials,
      activeTrialId: project.activeTrialId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  duplicateProject,
  deleteProject,
  addOrUpdateTrial
};
