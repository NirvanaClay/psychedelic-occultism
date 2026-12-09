const entityLabels = {
  Concept: {
    singular: 'Concept',
    plural: 'Concepts',
  },

  Experience: {
    singular: 'Experiential Element',
    plural: 'Experiential Elements',
  },

  Technique: {
    singular: 'Technique',
    plural: 'Techniques',
  },

  Substance: {
    singular: 'Substance',
    plural: 'Substances',
  },

  Source: {
    singular: 'Source',
    plural: 'Sources',
  },

  Person: {
    singular: 'Person',
    plural: 'People',
  },

  Writing: {
    singular: 'Writing',
    plural: 'Writings',
  },

  Report: {
    singular: 'Report',
    plural: 'Reports',
  },

  Quote: {
    singular: 'Quote',
    plural: 'Quotes',
  },

  Spirituality: {
    singular: 'Spiritual System',
    plural: 'Spiritual Systems',
  },

  Interpretation: {
    singular: 'Interpretation',
    plural: 'Interpretations',
  },

  Web: {
    singular: 'Web',
    plural: 'Webs',
  },
};

export const getEntityLabel = (type, plural = false) => {
  const labels = entityLabels[type];

  if (!labels) {
    return type;
  }

  return plural ? labels.plural : labels.singular;
};

export default entityLabels;