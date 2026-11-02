const express = require('express');
const router = express.Router();

const Spirituality = require('../models/Spirituality');
const spiritualities = require('../data/spiritualityData')

const Quote = require('../models/Quote')
const Summary = require('../models/Summary')
const Source = require('../models/Source')
const Person = require('../models/Person')
const Tag = require('../models/Tag')

const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/all', async (req, res) => {
    try {
        const spiritualities = await Spirituality.find();
        res.json(spiritualities);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const spirituality = await Spirituality.findById(req.params.id);
        if (!spirituality) {
            return res.status(404).json({ message: 'Spiritual system not found' });
        }
        res.json(spirituality);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id/quotes', async (req, res) => {
    const spiritualityId = req.params.id;
    try {
        // const quotes = await Quote.find({ spirituality: spiritualityId })
        // .populate('person');
        const quotes = await Quote.find({ spiritualities: spiritualityId })
        .populate('person')
        .populate('source');
        
        if (quotes.length > 0) {
            res.json(quotes);  // Return the array of quotes
        } else {
            res.json({ message: 'No quotes associated with this spirituality.' }); // Return a message if no quotes are found
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'An error occurred while fetching quotes.' });
    }
});

router.get('/:id/summaries', async (req, res) => {
  const spiritualityId = req.params.id;
  try {
      const summaries = await Summary.find({ spirituality: spiritualityId });
      if (summaries.length > 0) {
          res.json(summaries);  // Return the array of quotes
      } else {
          res.json({ message: 'No summaries associated with this spirituality.' }); // Return a message if no quotes are found
      }
  } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'An error occurred while fetching summaries:', error });
  }
});

router.get('/:id/summaries/:id2', async (req, res) => {
    const { id: spiritualityId, id2: summaryId } = req.params; // Extract the spirituality and summary IDs
    console.log("Running GET route for summary.")
    try {
      const summary = await Summary.findOne({ _id: summaryId, spirituality: spiritualityId }); // Query for the specific summary under the given spirituality
      if (summary) {
        res.json(summary); // Return the summary if found
      } else {
        res.status(404).json({ message: 'Summary not found for this spirituality.' }); // Return a 404 if not found
      }
    } catch (error) {
      console.error('Error fetching specific summary:', error);
      res.status(500).json({ error: 'An error occurred while fetching the specific summary.' });
    }
  });

  router.get('/:id/sources', async (req, res) => {
    const spiritualityId = req.params.id;

    try {
      const sources = await Source.find({
        spiritualities: spiritualityId,
      }).populate('people');

      res.json(sources);
    } catch (error) {
      console.error('Error fetching sources:', error);
      res.status(500).json({
        error: 'An error occurred while fetching sources.',
      });
    }
  });

  router.get('/:id/people', async (req, res) => {
    const spiritualityId = req.params.id;

    try {
      const people = await Person.find({
        spiritualities: spiritualityId,
      });
      // 6a781da105e150ec00cb596e
      // db.sources.find({ spiritualities: ObjectId("6a781da105e150ec00cb596e") })

      res.json(people);
    } catch (error) {
      console.error('Error fetching people:', error);
      res.status(500).json({
        error: 'An error occurred while fetching people.',
      });
    }
  });
  
  
  

// router.post('/:id/summaries', authenticateToken);
// router.get('/:id1/summaries/:id2');

router.post('/populate', async (req, res) => {
    try {
      await Spirituality.insertMany(spiritualities);
      res.status(200).send('Spiritualities have been added to the database');
    } catch (error) {
      res.status(500).send('Error populating the database: ' + error.message);
    }
  });

module.exports = router;
