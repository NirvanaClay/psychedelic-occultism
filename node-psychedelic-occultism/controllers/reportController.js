const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Report = require('../models/Report');
const protect = require('../middleware/authMiddleware');

// Optional authentication for public GET routes.
// Assumes protect sets req.user.userId when a valid token is provided.
const optionalAuth = (req, res, next) => {
  if (!req.headers.authorization) {
    return next();
  }

  return protect(req, res, next);
};

// Determine whether a user can view a report.
const canViewReport = (report, userId) => {
  const isOwner =
    userId &&
    String(report.createdBy?._id || report.createdBy) === String(userId);

  if (isOwner) return true;

  switch (report.visibility) {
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

// Get all visible reports
router.get('/all', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.userId;

    const visibilityConditions = [
      { visibility: 'Public' },
    ];

    if (userId) {
      visibilityConditions.push(
        { visibility: 'Members Only' },
        { createdBy: userId }
      );
    }

    const reports = await Report.find({
      $or: visibilityConditions,
    })
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

// Get a specific report by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid report ID',
      });
    }

    const report = await Report.findById(req.params.id)
      .populate('createdBy', 'username');

    if (!report) {
      return res.status(404).json({
        error: 'Report not found',
      });
    }

    if (!canViewReport(report, req.user?.userId)) {
      return res.status(403).json({
        error: 'Not authorized to view this report',
      });
    }

    res.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

// Create a report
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

    const report = new Report({
      createdBy: req.user.userId,
      title,
      content,
      type,
      tags,
      visibility,
      anonymous,
      date,
    });

    await report.save();

    res.status(201).json(report);
  } catch (error) {
    console.error('Error creating report:', error);

    res.status(400).json({
      error: error.message,
    });
  }
});

// Update a report
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid report ID',
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        error: 'Report not found',
      });
    }

    if (String(report.createdBy) !== String(req.user.userId)) {
      return res.status(403).json({
        error: 'Not authorized to edit this report',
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
        report[field] = req.body[field];
      }
    });

    await report.save();

    res.json(report);
  } catch (error) {
    console.error('Error updating report:', error);

    res.status(400).json({
      error: error.message,
    });
  }
});

// Delete a report
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid report ID',
      });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        error: 'Report not found',
      });
    }

    if (String(report.createdBy) !== String(req.user.userId)) {
      return res.status(403).json({
        error: 'Not authorized to delete this report',
      });
    }

    await report.deleteOne();

    res.json({
      message: 'Report deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting report:', error);

    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;
