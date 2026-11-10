
const formatEntityName = require('./formatEntityName');

const findExistingEntity = async (Model, name, excludeId = null) => {
  const normalizedName = formatEntityName(name);

  const query = {
    name: normalizedName,
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Model.findOne(query)
    .collation({ locale: 'en', strength: 2 })
    .select('_id name slug')
    .lean();
};

module.exports = findExistingEntity;
