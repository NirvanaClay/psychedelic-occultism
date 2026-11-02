const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Selection = require('../models/Selection');
const Definition = require('../models/Definition');
const Interpretation = require('../models/Interpretation');
const Web = require('../models/Web');
const protect = require('../middleware/authMiddleware');

const selectableModels = {
  Definition,
  Interpretation,
  Web,
};

const getSelectionSubject = (entity, refModel) => {
  if (refModel === 'Definition') {
    return {
      refModel: 'Concept',
      refId: entity.concept,
    };
  }

  if (refModel === 'Interpretation') {
    return {
      refModel: entity.subject.refModel,
      refId: entity.subject.refId,
    };
  }

  // Web selections do not currently have a separate subject.
  return undefined;
};

// Get a user's selections.
// Optionally filter by entity type and subject.
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type, subjectId } = req.query;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        error: 'Invalid User ID',
      });
    }

    const query = { user: userId };

    if (type) {
      query['entity.refModel'] = type;
    }

    if (subjectId) {
      if (!mongoose.isValidObjectId(subjectId)) {
        return res.status(400).json({
          error: 'Invalid subject ID',
        });
      }

      query['subject.refId'] = subjectId;
    }

    const selections = await Selection.find(query)
      .sort({ isPrimary: -1, createdAt: -1 });

    if (type === 'Definition') {
      await Selection.populate(selections, {
        path: 'entity.refId',
        model: 'Definition',
        populate: [
          {
            path: 'concept',
            select: 'name slug',
          },
          {
            path: 'createdBy',
            select: 'username',
          },
        ],
      });
    }

    if (type === 'Interpretation') {
      // Populate the selected Interpretations and their authors.
      await Selection.populate(selections, {
        path: 'entity.refId',
        model: 'Interpretation',
        populate: {
          path: 'createdBy',
          select: 'username',
        },
      });

      // Populate Concept subjects with their names and slugs.
      const conceptSelections = selections.filter(
        (selection) => selection.subject?.refModel === 'Concept'
      );

      await Selection.populate(conceptSelections, {
        path: 'subject.refId',
        model: 'Concept',
        select: 'name slug',
      });
    }

    res.json(selections);
  } catch (error) {
    console.error('Error fetching selections:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


// Select a Definition.
// Does not automatically designate it as primary.
router.post('/definition', protect, async (req, res) => {
  try {
    const { definitionId } = req.body;

    if (!mongoose.isValidObjectId(definitionId)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    const definition = await Definition.findById(definitionId);

    if (!definition) {
      return res.status(404).json({
        error: 'Definition not found',
      });
    }

    const selection = await Selection.findOneAndUpdate(
      {
        user: req.user.userId,
        'entity.refModel': 'Definition',
        'entity.refId': definition._id,
      },
      {
        $setOnInsert: {
          subject: {
            refModel: 'Concept',
            refId: definition.concept,
          },
          isPrimary: false,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    res.json(selection);
  } catch (error) {
    console.error('Error selecting Definition:', error);

    res.status(error.code === 11000 ? 409 : 500).json({
      error: 'Failed to select Definition',
    });
  }
});


// Make an already-selected Definition primary.
router.put('/definition/:definitionId/primary', protect, async (req, res) => {
  try {
    const { definitionId } = req.params;

    if (!mongoose.isValidObjectId(definitionId)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    const selection = await Selection.findOne({
      user: req.user.userId,
      'entity.refModel': 'Definition',
      'entity.refId': definitionId,
    });

    if (!selection) {
      return res.status(404).json({
        error: 'Select this Definition before making it primary',
      });
    }

    // Clear the existing primary for this Concept.
    await Selection.updateMany(
      {
        user: req.user.userId,
        'entity.refModel': 'Definition',
        'subject.refModel': 'Concept',
        'subject.refId': selection.subject.refId,
        isPrimary: true,
      },
      {
        $set: { isPrimary: false },
      }
    );

    selection.isPrimary = true;
    await selection.save();

    res.json(selection);
  } catch (error) {
    console.error('Error setting primary Definition:', error);

    res.status(error.code === 11000 ? 409 : 500).json({
      error: 'Failed to set primary Definition',
    });
  }
});


// Remove primary designation, but keep the selection.
router.delete('/definition/:definitionId/primary', protect, async (req, res) => {
  try {
    const { definitionId } = req.params;

    if (!mongoose.isValidObjectId(definitionId)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    const selection = await Selection.findOneAndUpdate(
      {
        user: req.user.userId,
        'entity.refModel': 'Definition',
        'entity.refId': definitionId,
        isPrimary: true,
      },
      {
        $set: { isPrimary: false },
      },
      { new: true }
    );

    if (!selection) {
      return res.status(404).json({
        error: 'Primary Definition selection not found',
      });
    }

    res.json(selection);
  } catch (error) {
    console.error('Error removing primary Definition:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


// Deselect a Definition entirely.
router.delete('/definition/:definitionId', protect, async (req, res) => {
  try {
    const { definitionId } = req.params;

    if (!mongoose.isValidObjectId(definitionId)) {
      return res.status(400).json({
        error: 'Invalid Definition ID',
      });
    }

    const selection = await Selection.findOneAndDelete({
      user: req.user.userId,
      'entity.refModel': 'Definition',
      'entity.refId': definitionId,
    });

    if (!selection) {
      return res.status(404).json({
        error: 'Definition selection not found',
      });
    }

    res.json({
      message: 'Definition deselected successfully',
    });
  } catch (error) {
    console.error('Error deselecting Definition:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


// Select an entity without automatically making it primary.
router.post('/', protect, async (req, res) => {
  try {
    const { refModel, refId } = req.body;

    const Model = selectableModels[refModel];

    if (!Model || !mongoose.isValidObjectId(refId)) {
      return res.status(400).json({
        error: 'Invalid entity type or ID',
      });
    }

    const entity = await Model.findById(refId);

    if (!entity) {
      return res.status(404).json({
        error: `${refModel} not found`,
      });
    }

    const selection = await Selection.findOneAndUpdate(
      {
        user: req.user.userId,
        'entity.refModel': refModel,
        'entity.refId': entity._id,
      },
      {
        $setOnInsert: {
          subject: getSelectionSubject(entity, refModel),
          isPrimary: false,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
      }
    );

    res.json(selection);
  } catch (error) {
    console.error('Error selecting entity:', error);

    res.status(error.code === 11000 ? 409 : 500).json({
      error: 'Failed to select entity',
    });
  }
});


// Make an existing selection primary.
router.put('/:selectionId/primary', protect, async (req, res) => {
  try {
    const { selectionId } = req.params;

    if (!mongoose.isValidObjectId(selectionId)) {
      return res.status(400).json({
        error: 'Invalid Selection ID',
      });
    }

    const selection = await Selection.findOne({
      _id: selectionId,
      user: req.user.userId,
    });

    if (!selection) {
      return res.status(404).json({
        error: 'Selection not found',
      });
    }

    if (!selection.subject?.refId) {
      return res.status(400).json({
        error: 'This selection does not support primary designation',
      });
    }

    await Selection.updateMany(
      {
        user: req.user.userId,
        'entity.refModel': selection.entity.refModel,
        'subject.refModel': selection.subject.refModel,
        'subject.refId': selection.subject.refId,
        isPrimary: true,
      },
      {
        $set: { isPrimary: false },
      }
    );

    selection.isPrimary = true;
    await selection.save();

    res.json(selection);
  } catch (error) {
    console.error('Error setting primary selection:', error);

    res.status(error.code === 11000 ? 409 : 500).json({
      error: 'Failed to set primary selection',
    });
  }
});


// Remove primary status while retaining the selection.
router.delete('/:selectionId/primary', protect, async (req, res) => {
  try {
    const { selectionId } = req.params;

    if (!mongoose.isValidObjectId(selectionId)) {
      return res.status(400).json({
        error: 'Invalid Selection ID',
      });
    }

    const selection = await Selection.findOneAndUpdate(
      {
        _id: selectionId,
        user: req.user.userId,
        isPrimary: true,
      },
      {
        $set: { isPrimary: false },
      },
      { new: true }
    );

    if (!selection) {
      return res.status(404).json({
        error: 'Primary selection not found',
      });
    }

    res.json(selection);
  } catch (error) {
    console.error('Error removing primary selection:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});


// Deselect an entity.
router.delete('/:selectionId', protect, async (req, res) => {
  try {
    const { selectionId } = req.params;

    if (!mongoose.isValidObjectId(selectionId)) {
      return res.status(400).json({
        error: 'Invalid Selection ID',
      });
    }

    const selection = await Selection.findOneAndDelete({
      _id: selectionId,
      user: req.user.userId,
    });

    if (!selection) {
      return res.status(404).json({
        error: 'Selection not found',
      });
    }

    res.json({
      message: 'Entity deselected successfully',
    });
  } catch (error) {
    console.error('Error deselecting entity:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;
