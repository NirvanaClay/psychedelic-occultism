
const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const Definition = require('../models/Definition');
const Concept = require('../models/Concept');
const protect = require('../middleware/authMiddleware');
const Selection = require('../models/Selection');

// Get definitions for a specific Concept
router.get('/concept/:conceptId', async (req, res) => {
  try {
    const { conceptId } = req.params;

    if (!mongoose.isValidObjectId(conceptId)) {
      return res.status(400).json({
        error: 'Invalid Concept ID',
      });
    }

    const definitions = await Definition.find({
      concept: conceptId,
    })
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(definitions);
  } catch (error) {
    console.error('Error fetching definitions:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


// Get a specific Definition
router.get('/:id', async (req, res) => {
  try {
    const definition = await Definition.findById(req.params.id)
      .populate('concept', 'name slug')
      .populate('createdBy', 'username');

    if (!definition) {
      return res.status(404).json({
        error: 'Definition not found',
      });
    }

    res.json(definition);
  } catch (error) {
    console.error('Error fetching definition:', error);

    res.status(400).json({
      error: 'Invalid Definition ID',
    });
  }
});


// Create a Definition
router.post('/', protect, async (req, res) => {
  try {
    const { conceptId, content } = req.body;

    if (!mongoose.isValidObjectId(conceptId)) {
      return res.status(400).json({
        error: 'Invalid Concept ID',
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        error: 'Definition content is required',
      });
    }

    const concept = await Concept.findById(conceptId);

    if (!concept) {
      return res.status(404).json({
        error: 'Concept not found',
      });
    }

    const definition = await Definition.create({
      concept: concept._id,
      content: content.trim(),
      createdBy: req.user.userId,
    });

    const populatedDefinition = await Definition.findById(
      definition._id
    )
      .populate('concept', 'name slug')
      .populate('createdBy', 'username');

    res.status(201).json(populatedDefinition);
  } catch (error) {
    console.error('Error creating definition:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


router.put('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        error: 'Definition content is required',
      });
    }

    const definition = await Definition.findById(id);

    if (!definition) {
      return res.status(404).json({
        error: 'Definition not found',
      });
    }

    if (definition.createdBy.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        error: 'Not authorized to edit this Definition',
      });
    }

    definition.content = content.trim();
    await definition.save();

    await definition.populate('createdBy', 'username');

    res.json(definition);
  } catch (error) {
    console.error('Error updating Definition:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


router.delete('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    const definition = await Definition.findById(id);

    if (!definition) {
      return res.status(404).json({
        error: 'Definition not found',
      });
    }

    if (definition.createdBy.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        error: 'Not authorized to delete this Definition',
      });
    }

    await definition.deleteOne();

    await Selection.deleteMany({
      'entity.refModel': 'Definition',
      'entity.refId': definition._id,
    });

    res.json({
      message: 'Definition deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting Definition:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;
