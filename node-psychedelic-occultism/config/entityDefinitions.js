const entityDefinitions = {
  Concept: {
    interpretable: true,
    inherentAssociations: false,
  },

  Source: {
    interpretable: true,
    inherentAssociations: false,
  },

  Person: {
    interpretable: true,
    inherentAssociations: false,
  },

  Experience: {
    interpretable: true,
    inherentAssociations: false,
  },

  Report: {
    interpretable: true,
    inherentAssociations: true,
  },

  Spirituality: {
    interpretable: true,
    inherentAssociations: false,
  },

  Writing: {
    interpretable: true,
    inherentAssociations: true,
  },

  Quote: {
    interpretable: true,
    inherentAssociations: false,
  },

  Interpretation: {
    interpretable: false,
    inherentAssociations: true,
  },

  Technique: {
    interpretable: true,
    inherentAssociations: true,
  },

  Summary: {
    interpretable: true,
    inherentAssociations: true,
  },

  Web: {
    interpretable: true,
    inherentAssociations: false,
  },

  Substance: {
    interpretable: false,
    inherentAssociations: false,
  },
};

module.exports = entityDefinitions;