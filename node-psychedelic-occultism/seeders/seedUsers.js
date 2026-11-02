const User = require("../models/User");
const userData = require("../data/userData");

const seedUsers = async () => {
  try {
    await User.deleteMany({
      email: { $in: userData.map(user => user.email) }
    });

    const createdUsers = [];

    for (const user of userData) {
      const newUser = await User.create({
        ...user,
        password: "password"
      });

      createdUsers.push(newUser);
    }

    console.log(`${createdUsers.length} demo users seeded successfully.`);

    return createdUsers;
  } catch (error) {
    console.error("Error seeding users:", error);
    throw error;
  }
};

module.exports = seedUsers;