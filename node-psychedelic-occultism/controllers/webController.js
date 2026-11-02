const express = require('express');
const router = express.Router();
const Web = require('../models/Web');
const Quote = require('../models/Quote');
const protect = require('../middleware/authMiddleware')

// ✅ GET: Retrieve all webs
router.get('/', protect, async (req, res) => {
  try {
    const webs = await Web.find({
      createdBy: req.user.userId,
    }).populate('createdBy', 'username');

    res.json(webs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ GET: Retrieve a specific web by ID
router.get('/:id', async (req, res) => {
  try {
    const web = await Web.findById(req.params.id)
      .populate('createdBy', 'username')
      .populate('nodes.refId')
      .exec();

    if (!web) return res.status(404).json({ error: "Web not found" });

    const quotes = web.nodes
      .filter(node => node.refModel === 'Quote' && node.refId)
      .map(node => node.refId);

    await Quote.populate(quotes, [
      { path: 'person', select: 'name slug' },
      { path: 'source', select: 'title slug' },
    ]);

    res.json(web);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// ✅ POST: Create a new web

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, nodes } = req.body;

    let webTitle = typeof title === 'string' ? title.trim() : '';

    // Generate a title if the user didn't provide one
    if (!webTitle) {
      const existingWebs = await Web.find({
        createdBy: req.user.userId,
        title: /^Web \d+$/i,
      }).select('title');

      let highestNumber = 0;

      existingWebs.forEach((web) => {
        const match = web.title.match(/^Web (\d+)$/i);

        if (match) {
          const number = parseInt(match[1], 10);
          highestNumber = Math.max(highestNumber, number);
        }
      });

      webTitle = `Web ${highestNumber + 1}`;
    }

    const normalizedTitle = webTitle.toLowerCase();

    const newWeb = new Web({
      title: webTitle,
      normalizedTitle,
      description,
      createdBy: req.user.userId,
      nodes: nodes || [],
    });

    await newWeb.save();

    res.status(201).json(newWeb);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: 'A Web with this title already exists.',
      });
    }

    console.error('Error creating Web:', err);
    res.status(500).json({ error: err.message });
  }
});


router.put('/:id', protect, async (req, res) => {
  try {
    const { refModel, refId } = req.body;

    // Validate input
    if (!refModel || !refId) {
      return res.status(400).json({ 
        error: "Please provide both refModel and refId",
        code: "MISSING_DATA" 
      });
    }

    // Check if web exists
    const existingWeb = await Web.findOne({
      _id: req.params.id,
      createdBy: req.user.userId,
    });
    if (!existingWeb) {
      return res.status(404).json({ 
        error: "Web not found",
        code: "WEB_NOT_FOUND" 
      });
    }

    // Check for duplicates
    const isDuplicate = existingWeb.nodes.some(
      node => node.refModel === refModel && node.refId.toString() === refId
    );
    if (isDuplicate) {
      return res.status(400).json({ 
        error: "This item already exists in the web",
        code: "DUPLICATE_NODE" 
      });
    }

    // Update the web
    const updatedWeb = await Web.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: req.user.userId,
      },
      { $addToSet: { nodes: { refModel, refId } } },
      { new: true }
    );

    res.json({ 
      success: true, 
      updatedWeb,
      message: "Node added successfully"
    });

  } catch (err) {
    // Handle specific MongoDB errors
    if (err.name === 'CastError') {
      return res.status(400).json({ 
        error: "Invalid web ID format",
        code: "INVALID_ID" 
      });
    }

    console.error("🔥 Server error:", err.message);
    res.status(500).json({ 
      error: "Internal server error occurred",
      code: "SERVER_ERROR" 
    });
  }
});

// ✅ DELETE: Delete a web

router.delete('/:id', protect, async (req, res) => {
  try {
    const deletedWeb = await Web.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user.userId,
    });

    if (!deletedWeb) {
      return res.status(404).json({
        error: 'Web not found',
      });
    }

    res.json({ message: 'Web deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
