const entityDefinitions = require('./entityDefinitions');

const entityConfig = {
  Concept: {
    model: require('../models/Concept'),
    searchField: 'name',
    displayField: 'name',
    label: 'Concepts',
  },

  Source: {
    model: require('../models/Source'),
    searchField: 'title',
    displayField: 'title',
    label: 'Sources',
  },

  Person: {
    model: require('../models/Person'),
    searchField: 'name',
    displayField: 'name',
    label: 'People',
  },

  Experience: {
    model: require('../models/Experience'),
    searchField: 'name',
    displayField: 'name',
    label: 'Experiences',
  },

  Report: {
    model: require('../models/Report'),
    searchField: 'title',
    displayField: 'title',
    label: 'Reports',
  },

  Spirituality: {
    model: require('../models/Spirituality'),
    searchField: 'name',
    displayField: 'name',
    label: 'Spiritualities',
  },

  Writing: {
    model: require('../models/Writing'),
    searchFields: ['title', 'content'],
    displayField: 'title',
    fallbackDisplayField: 'content',
    label: 'Writings',
  },
  
  Quote: {
    model: require('../models/Quote'),
    searchField: 'text',
    displayField: 'text',
    label: 'Quotes',
  },

  Interpretation: {
    model: require('../models/Interpretation'),
    searchField: 'content',
    displayField: 'content',
    label: 'Interpretations',
  },

  Technique: {
    model: require('../models/Technique'),
    searchField: 'name',
    displayField: 'name',
    label: 'Techniques',
  },

  Summary: {
    model: require('../models/Summary'),
    searchField: 'title',
    displayField: 'title',
    label: 'Summaries',
  },

  Web: {
    model: require('../models/Web'),
    searchField: 'title',
    displayField: 'title',
    label: 'Webs',
  },

  Substance: {
    model: require('../models/Substance'),
    searchField: 'name',
    displayField: 'name',
    label: 'Substances',
  },
};

const entityTypes = Object.fromEntries(
  Object.entries(entityConfig).map(([type, config]) => {
    if (!entityDefinitions[type]) {
      throw new Error(`Missing entity definition: ${type}`);
    }

    return [
      type,
      {
        ...config,
        ...entityDefinitions[type],
      },
    ];
  })
);

module.exports = entityTypes;

