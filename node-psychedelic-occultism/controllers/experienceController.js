
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Experience = require('../models/Experience');
const protect = require('../middleware/authMiddleware');

// Optional authentication for public GET routes.
// Assumes protect sets req.user.userId when a valid token is provided.
const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) {
    return next();
  }

  return protect(req, res, next);
};

// Determine whether a user can view an experience.
const canViewExperience = (experience, userId) => {
  const isOwner =
    userId &&
    experience.user._id.toString() === userId.toString()

  if (isOwner) return true;

  switch (experience.visibility) {
    case 'Public':
      return true;

    case 'Members Only':
      return Boolean(userId);

    case 'Friends Only':
    case 'Private':
    default:
      return false;
  }
};

// Get all visible experiences
router.get('/all', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;

    const visibilityConditions = [
      { visibility: 'Public' },
    ];

    if (userId) {
      visibilityConditions.push(
        { visibility: 'Members Only' },
        { user: userId }
      );
    }

    const experiences = await Experience.find({
      $or: visibilityConditions,
    })
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    res.json(experiences);
  } catch (error) {
    console.error('Error fetching experiences:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

// Get a specific experience by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid experience ID',
      });
    }

    const experience = await Experience.findById(req.params.id)
      .populate('user', 'username');

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    if (!canViewExperience(experience, req.user?.userId)) {
      return res.status(403).json({
        error: 'Not authorized to view this experience',
      });
    }

    res.json(experience);
  } catch (error) {
    console.error('Error fetching experience:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

// Create an experience
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      content,
      type,
      tags,
      visibility,
      anonymous,
      date,
    } = req.body;

    if (!title?.trim() || !content?.trim() || !type) {
      return res.status(400).json({
        error: 'Title, content, and type are required',
      });
    }

    const experience = new Experience({
      user: req.user.userId,
      title,
      content,
      type,
      tags,
      visibility,
      anonymous,
      date,
    });

    await experience.save();

    res.status(201).json(experience);
  } catch (error) {
    console.error('Error creating experience:', error);

    res.status(400).json({
      error: error.message,
    });
  }
});

// Update an experience
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid experience ID',
      });
    }

    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    if (experience.user.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to edit this experience',
      });
    }

    const editableFields = [
      'title',
      'content',
      'type',
      'tags',
      'visibility',
      'anonymous',
      'date',
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        experience[field] = req.body[field];
      }
    });

    await experience.save();

    res.json(experience);
  } catch (error) {
    console.error('Error updating experience:', error);

    res.status(400).json({
      error: error.message,
    });
  }
});

// Delete an experience
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid experience ID',
      });
    }

    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    if (experience.user.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to delete this experience',
      });
    }

    await experience.deleteOne();

    res.json({
      message: 'Experience deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting experience:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;

