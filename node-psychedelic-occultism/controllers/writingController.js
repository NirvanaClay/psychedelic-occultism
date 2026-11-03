
const express = require('express');
const router = express.Router();

const Writing = require('../models/Writing');
const protect = require('../middleware/authMiddleware');

// Get all writings
router.get('/all', async (req, res) => {
  try {
    const writings = await Writing.find()
      .populate('createdBy', 'username');

    res.json(writings);
  } catch (error) {
    console.error('Error fetching writings:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific writing by ID
router.get('/:id', async (req, res) => {
  try {
    const writing = await Writing.findById(req.params.id)
      .populate('createdBy', 'username');

    if (!writing) {
      return res.status(404).json({
        error: 'Writing not found',
      });
    }

    res.json(writing);
  } catch (error) {
    console.error('Error fetching writing:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a writing
router.post('/', protect, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({
        error: 'Content is required',
      });
    }

    const writing = new Writing({
      title: typeof title === 'string' ? title.trim() : '',
      content: content.trim(),
      createdBy: req.user.userId,
    });

    const savedWriting = await writing.save();

    res.status(201).json(savedWriting);
  } catch (error) {
    console.error('Error creating writing:', error);
    res.status(400).json({ error: error.message });
  }
});


// Update a writing
router.put('/:id', protect, async (req, res) => {
  try {
    const writing = await Writing.findById(req.params.id);

    if (!writing) {
      return res.status(404).json({
        error: 'Writing not found',
      });
    }

    if (writing.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to edit this writing',
      });
    }

    const { title, content } = req.body;

    if (title !== undefined) writing.title = title;
    if (content !== undefined) writing.content = content;

    await writing.save();

    res.json(writing);
  } catch (error) {
    console.error('Error updating writing:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete a writing
router.delete('/:id', protect, async (req, res) => {
  try {
    const writing = await Writing.findById(req.params.id);

    if (!writing) {
      return res.status(404).json({
        error: 'Writing not found',
      });
    }

    if (writing.createdBy.toString() !== req.user.userId) {
      return res.status(403).json({
        error: 'Not authorized to delete this writing',
      });
    }

    await writing.deleteOne();

    res.json({
      message: 'Writing deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting writing:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
