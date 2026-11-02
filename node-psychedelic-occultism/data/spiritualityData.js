const { slugify } = require('../middleware/slugMiddleware');

const spiritualityData = [
  {
    name: 'Christianity',
    defaultDescription: "...",
    relevantSourceSlugs: [
      'bible',
    ],
    significantQuotes: [],
    ideaExplorations: []
  },
  {
    name: 'Eastern Spirituality',
    defaultDescription: "...",
    relevantSourceSlugs: [
      'the-book-on-the-taboo-against-knowing-who-you-are',
      'the-wisdom-of-insecurity',
    ],
    significantQuotes: [],
    ideaExplorations: []
  },
  {
    name: 'Occultism',
    defaultDescription: "...",
    relevantSourceSlugs: [
      'the-book-of-the-law',
      'magick-without-tears',
    ],
    significantQuotes: [],
    ideaExplorations: []
  },
  {
    name: 'Psychedelics',
    defaultDescription: "...",
    relevantSourceSlugs: [
      'food-of-the-gods',
      'true-hallucinations',
      'the-psychedelic-experience',
      'politics-of-ecstasy',
      'programming-and-metaprogramming-in-the-human-biocomputer',
      'center-of-the-cyclone',
    ],
    significantQuotes: [],
    ideaExplorations: []
  }
]

spiritualityData.forEach(item => {
  item.slug = slugify(item.name);
});

module.exports = spiritualityData;