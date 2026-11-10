const formatEntityName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

module.exports = formatEntityName;