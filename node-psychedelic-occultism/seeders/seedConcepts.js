
const Concept = require('../models/Concept');
const conceptData = require('../data/conceptData');
const { slugify } = require('../middleware/slugMiddleware');

const seedConcepts = async () => {
  try {
    console.log('Seeding concepts...');

    await Concept.deleteMany({});
    console.log('Existing concepts data cleared');

    const conceptsWithSlugs = conceptData.map(concept => ({
      ...concept,
      slug: slugify(concept.name),
    }));

    await Concept.insertMany(conceptsWithSlugs);

    console.log('Concept data seeded successfully');
  } catch (error) {
    console.error('Error seeding concepts:', error);
    throw error;
  }
};

module.exports = seedConcepts;
