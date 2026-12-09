const entityLayoutConfig = {
  Writing: {
    left: [
      'Concept',
      'Experience',
    ],
    right: [
      'Source',
      'Person',
      'Report',
    ],
  },

  Source: {
    left: [
      'Concept',
      'Experience',
    ],
    right: [
      'Writing',
      'Person',
      'Report',
    ],
  },

  Report: {
    left: [
      'Experience',
      'Concept',
      'Technique',
      'Substance',
    ],
    right: [
      'Report',
      'Writing',
      'Source',
      'Person',
    ],
  },
  Experience: {
    left: [
      'Experience',
      'Concept',
      'Technique',
      'Substance',
    ],
    right: [
      'Report',
      'Writing',
      'Source',
      'Person',
    ],
  },
};

export default entityLayoutConfig;