const express = require('express');
const mongoose = require('mongoose');

const Interpretation = require('../models/Interpretation');
const Selection = require('../models/Selection');
const protect = require('../middleware/authMiddleware');


const router = express.Router();

const allowedSubjects = Interpretation.schema.path('subject.refModel').enumValues;

// Get interpretations for a subject
router.get('/subject/:refModel/:refId', async (req, res) => {
  try {
    const { refModel, refId } = req.params;

    if (!allowedSubjects.includes(refModel)) {
      return res.status(400).json({ error: 'Invalid subject type' });
    }

    if (!mongoose.isValidObjectId(refId)) {
      return res.status(400).json({ error: 'Invalid subject ID' });
    }

    const interpretations = await Interpretation.find({
      'subject.refModel': refModel,
      'subject.refId': refId,
    })
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(interpretations);
  } catch (error) {
    console.error('Error fetching interpretations:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a single interpretation
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid interpretation ID' });
    }

    const interpretation = await Interpretation.findById(req.params.id)
      .populate('createdBy', 'username');

    if (!interpretation) {
      return res.status(404).json({ error: 'Interpretation not found' });
    }

    res.json(interpretation);
  } catch (error) {
    console.error('Error fetching interpretation:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create an interpretation
router.post('/', protect, async (req, res) => {
  try {
    const { subject, content } = req.body;

    if (
      !subject ||
      !allowedSubjects.includes(subject.refModel) ||
      !mongoose.isValidObjectId(subject.refId)
    ) {
      return res.status(400).json({ error: 'Invalid subject' });
    }

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: 'Interpretation content is required' });
    }

    const interpretation = await Interpretation.create({
      subject: {
        refModel: subject.refModel,
        refId: subject.refId,
      },
      content: content.trim(),
      createdBy: req.user.userId,
    });

    await interpretation.populate('createdBy', 'username');

    res.status(201).json(interpretation);
  } catch (error) {
    console.error('Error creating interpretation:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Edit an interpretation
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid interpretation ID' });
    }

    const interpretation = await Interpretation.findById(req.params.id);

    if (!interpretation) {
      return res.status(404).json({ error: 'Interpretation not found' });
    }

    if (String(interpretation.createdBy) !== String(req.user.userId)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { content } = req.body;

    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ error: 'Interpretation content is required' });
    }

    interpretation.content = content.trim();

    await interpretation.save();
    await interpretation.populate('createdBy', 'username');

    res.json(interpretation);
  } catch (error) {
    console.error('Error updating interpretation:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete an interpretation
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid interpretation ID' });
    }

    const interpretation = await Interpretation.findById(req.params.id);

    if (!interpretation) {
      return res.status(404).json({ error: 'Interpretation not found' });
    }

    if (String(interpretation.createdBy) !== String(req.user.userId)) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Interpretation.findByIdAndDelete(interpretation._id);

    await Selection.deleteMany({
      'entity.refModel': 'Interpretation',
      'entity.refId': interpretation._id,
    });

    res.json({ message: 'Interpretation deleted successfully' });
  } catch (error) {
    console.error('Error deleting interpretation:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;