const express = require('express');
const router = express.Router();

const Experience = require('../models/Experience');
const protect = require('../middleware/authMiddleware');
const findExistingEntity = require('../utils/findExistingEntity');

// Get all experiences
router.get('/all', async (req, res) => {
  try {
    const experiences = await Experience.find()
      .populate('createdBy', 'username');

    res.json(experiences);
  } catch (error) {
    console.error('Error fetching experiences:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific experience by slug
router.get('/:slug', async (req, res) => {
  try {
    const experience = await Experience.findOne({
      slug: req.params.slug,
    }).populate('createdBy', 'username');

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    res.json(experience);
  } catch (error) {
    console.error('Error fetching experience:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create an experience
router.post('/', protect, async (req, res) => {
  try {
    const { name, summary } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Experience name is required',
      });
    }

    const existing = await findExistingEntity(Experience, name);

    if (existing) {
      return res.status(409).json({
        error: `The experience "${existing.name}" already exists.`,
        existingEntity: existing,
      });
    }

    const newExperience = new Experience({
      name,
      summary,
      createdBy: req.user.userId,
    });

    const savedExperience = await newExperience.save();

    res.status(201).json(savedExperience);
  } catch (error) {
    console.error('Error creating experience:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An experience with this name or slug already exists.',
      });
    }

    res.status(400).json({
      error: error.message,
    });
  }
});

// Update an experience
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, summary } = req.body;

    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    if (String(experience.createdBy) !== String(req.user.userId)) {
      return res.status(403).json({
        error: 'Not authorized to edit this experience',
      });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          error: 'Experience name is required',
        });
      }

      const existing = await findExistingEntity(
        Experience,
        name,
        experience._id
      );

      if (existing) {
        return res.status(409).json({
          error: `The experience "${existing.name}" already exists.`,
          existingEntity: existing,
        });
      }

      experience.name = name;
    }

    if (summary !== undefined) {
      experience.summary = summary;
    }

    await experience.save();

    res.json(experience);
  } catch (error) {
    console.error('Error updating experience:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An experience with this name or slug already exists.',
      });
    }

    res.status(400).json({
      error: 'Failed to update experience',
    });
  }
});

// Delete an experience
router.delete('/:id', protect, async (req, res) => {
  try {
    const experience = await Experience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({
        error: 'Experience not found',
      });
    }

    if (String(experience.createdBy) !== String(req.user.userId)) {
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
