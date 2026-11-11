const express = require('express');
const router = express.Router();

const entityTypes = require('../config/entityTypes');

router.get('/types', (req, res) => {
  const types = Object.entries(entityTypes).map(([value, config]) => ({
    value,
    label: config.label,
  }));

  res.json({ types });
});

router.get('/', async (req, res) => {
  try {
    const { q = '', type = '' } = req.query;

    const search = typeof q === 'string' ? q.trim() : '';

    if (!search) {
      return res.json({ results: [] });
    }

    if (type && !entityTypes[type]) {
      return res.status(400).json({
        error: 'Invalid entity type',
      });
    }

    const searchTerms = search
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[\s\p{P}\p{S}]+/u)
      .filter(Boolean);

    const escapedTerms = searchTerms.map((term) =>
      term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );

    const regex = new RegExp(
      escapedTerms.join('[\\s\\p{P}\\p{S}]*'),
      'iu'
    );

    const searches = Object.entries(entityTypes)
      .filter(([modelName]) => !type || type === modelName)
      .map(async ([modelName, config]) => {
        const searchFields =
          config.searchFields || [config.searchField];

        const query = {
          $or: searchFields.map((field) => ({
            [field]: regex,
          })),
        };

        // Reports are user-authored accounts with visibility settings.
        // Experiences are reusable phenomena and have no visibility field.
        if (modelName === 'Report') {
          query.visibility = 'Public';
        }

        const displayFields = [
          config.displayField,
          config.fallbackDisplayField,
          'slug',
          'image',
        ].filter(Boolean);

        const documents = await config.model
          .find(query)
          .select(displayFields.join(' '))
          .limit(10)
          .lean();

        return documents.map((document) => {
          const display =
            document[config.displayField] ||
            document[config.fallbackDisplayField] ||
            'Untitled';

          return {
            refModel: modelName,
            refId: document._id,
            name: String(display).slice(0, 150),
            slug: document.slug || '',
            image: document.image || '',
          };
        });
      });

    const results = (await Promise.all(searches)).flat();

    res.json({ results });
  } catch (error) {
    console.error('Error searching entities:', error);

    res.status(500).json({
      error: 'Failed to search entities',
    });
  }
});

module.exports = router;
