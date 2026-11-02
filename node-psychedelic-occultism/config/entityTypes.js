const entityTypes = {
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
    searchField: 'title',
    displayField: 'title',
    label: 'Experiences',
  },

  Spirituality: {
    model: require('../models/Spirituality'),
    searchField: 'name',
    displayField: 'name',
    label: 'Spiritualities',
  },
  
  Writing: {
    model: require('../models/Writing'),
    searchField: 'title',
    displayField: 'title',
    label: 'Writings',
  },

};

module.exports = entityTypes;
