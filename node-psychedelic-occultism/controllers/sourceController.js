
const express = require('express');
const router = express.Router();

const Source = require('../models/Source');
const Quote = require('../models/Quote');
const protect = require('../middleware/authMiddleware');

// Get all sources
router.get('/all', async (req, res) => {
  try {
    const sources = await Source.find();
    res.json(sources);
  } catch (error) {
    console.error('Error fetching sources:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a specific source by ID
router.get('/:id', async (req, res) => {
  try {
    const source = await Source.findById(req.params.id)
      .populate('people');

    if (!source) {
      return res.status(404).json({
        error: 'Source not found',
      });
    }

    res.json(source);
  } catch (error) {
    console.error('Error fetching source:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quotes belonging to a source
router.get('/:id/quotes', async (req, res) => {
  try {
    const source = await Source.findById(req.params.id);

    if (!source) {
      return res.status(404).json({
        error: 'Source not found',
      });
    }

    const quotes = await Quote.find({
      source: source._id,
    })
      .populate('person', 'name slug')
      .populate('source', 'title slug');

    res.json(quotes);
  } catch (error) {
    console.error('Error fetching quotes for source:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Add a quote to a source
router.post('/:id/quotes', async (req, res) => {
  try {
    const { text, reference } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        error: 'Quote text is required',
      });
    }

    const source = await Source.findById(req.params.id);

    if (!source) {
      return res.status(404).json({
        error: 'Source not found',
      });
    }

    const quote = await Quote.create({
      text: text.trim(),
      source: source._id,
      ...(source.people?.length && {
        person: source.people[0],
      }),
      ...(reference && { reference }),
    });

    const populatedQuote = await Quote.findById(quote._id)
      .populate('person', 'name slug')
      .populate('source', 'title slug');

    res.status(201).json(populatedQuote);
  } catch (error) {
    console.error('Error creating quote:', error);
    res.status(500).json({
      error: 'Failed to create quote',
    });
  }
});

// Add a new source
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      type,
      description,
      image,
      people,
      publicationDate,
    } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        error: 'Source title is required.',
      });
    }

    const validTypes = [
      'Book',
      'Sacred Text',
      'Article',
      'Website',
      'Talk',
      'Podcast',
      'Video',
      'Other',
    ];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: 'Invalid source type.',
      });
    }

    const cleanTitle = title.trim();

    const escapedTitle = cleanTitle.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const existingSource = await Source.findOne({
      title: {
        $regex: `^${escapedTitle}$`,
        $options: 'i',
      },
      type,
    });

    if (existingSource) {
      return res.status(409).json({
        error:
          'A source with this title and type already exists.',
        existingEntity: existingSource,
      });
    }

    const source = await Source.create({
      title: cleanTitle,
      type,
      ...(typeof description === 'string' && {
        description: description.trim(),
      }),
      ...(typeof image === 'string' && { image }),
      ...(Array.isArray(people) && { people }),
      ...(publicationDate && { publicationDate }),
    });

    res.status(201).json(source);
  } catch (error) {
    console.error('Error creating source:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'A source with this slug already exists.',
      });
    }

    res.status(400).json({
      error: 'Failed to create source',
    });
  }
});

// Update an existing source
router.put('/:id', async (req, res) => {
  try {
    const updatedSource = await Source.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedSource) {
      return res.status(404).json({
        error: 'Source not found',
      });
    }

    res.json(updatedSource);
  } catch (error) {
    console.error('Error updating source:', error);
    res.status(400).json({
      error: 'Failed to update source',
    });
  }
});

// Delete a source
router.delete('/:id', async (req, res) => {
  try {
    const deletedSource = await Source.findByIdAndDelete(
      req.params.id
    );

    if (!deletedSource) {
      return res.status(404).json({
        error: 'Source not found',
      });
    }

    res.json({
      message: 'Source deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting source:', error);
    res.status(500).json({
      error: 'Server error',
    });
  }
});

module.exports = router;
