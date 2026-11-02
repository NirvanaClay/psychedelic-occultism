const Spirituality = require('../models/Spirituality');
const spiritualityData = require('../data/spiritualityData');

async function seedSpiritualities() {
  try {
    await Spirituality.deleteMany({});
    console.log('Cleared existing Spirituality collection');

    await Spirituality.insertMany(spiritualityData);

    console.log('Inserted spiritualities into the database');
  } catch (err) {
    console.error('Error seeding spiritualities:', err);
    throw err;
  }
}

module.exports = seedSpiritualities;
