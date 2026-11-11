const formatEntityName = (name) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (match, separator, character) =>
      separator + character.toUpperCase()
    );
};

module.exports = formatEntityName;