
const Person = require('../models/Person');
const personData = require('../data/personData');

const seedPeople = async () => {
  try {
    console.log('Seeding people...');

    await Person.deleteMany({});
    console.log('Existing people data cleared');

    await Person.insertMany(personData);

    console.log('Person data seeded successfully');
  } catch (error) {
    console.error('Error seeding people:', error);
    throw error;
  }
};

module.exports = seedPeople;
