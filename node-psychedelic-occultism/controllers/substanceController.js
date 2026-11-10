const express = require('express');
const router = express.Router();

const Substance = require('../models/Substance');
const protect = require('../middleware/authMiddleware');
const findExistingEntity = require('../utils/findExistingEntity');

// Get all substances
router.get('/all', async (req, res) => {
  try {
    const substances = await Substance.find();

    res.json(substances);
  } catch (error) {
    console.error('Error fetching substances:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific substance by slug
router.get('/:slug', async (req, res) => {
  try {
    const substance = await Substance.findOne({
      slug: req.params.slug,
    });

    if (!substance) {
      return res.status(404).json({
        error: 'Substance not found',
      });
    }

    res.json(substance);
  } catch (error) {
    console.error('Error fetching substance:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a substance
router.post('/', protect, async (req, res) => {
  try {
    const { name, summary } = req.body;

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Substance name is required',
      });
    }

    const existing = await findExistingEntity(Substance, name);

    if (existing) {
      return res.status(409).json({
        error: `The substance "${existing.name}" already exists.`,
        existingEntity: existing,
      });
    }

    const newSubstance = new Substance({
      name,
      summary,
    });

    const savedSubstance = await newSubstance.save();

    res.status(201).json(savedSubstance);
  } catch (error) {
    console.error('Error creating substance:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'A substance with this name or slug already exists.',
      });
    }

    res.status(400).json({
      error: error.message,
    });
  }
});

// Update a substance
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, summary } = req.body;

    const substance = await Substance.findById(req.params.id);

    if (!substance) {
      return res.status(404).json({
        error: 'Substance not found',
      });
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          error: 'Substance name is required',
        });
      }

      const existing = await findExistingEntity(
        Substance,
        name,
        substance._id
      );

      if (existing) {
        return res.status(409).json({
          error: `The substance "${existing.name}" already exists.`,
          existingEntity: existing,
        });
      }

      substance.name = name;
    }

    if (summary !== undefined) {
      substance.summary = summary;
    }

    await substance.save();

    res.json(substance);
  } catch (error) {
    console.error('Error updating substance:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'A substance with this name or slug already exists.',
      });
    }

    res.status(400).json({
      error: 'Failed to update substance',
    });
  }
});

// Delete a substance
router.delete('/:id', protect, async (req, res) => {
  try {
    const substance = await Substance.findById(req.params.id);

    if (!substance) {
      return res.status(404).json({
        error: 'Substance not found',
      });
    }

    await substance.deleteOne();

    res.json({
      message: 'Substance deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting substance:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;
