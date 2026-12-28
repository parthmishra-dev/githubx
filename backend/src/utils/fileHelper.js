const path = require("path");

const resolveFromRoot = (...segments) => path.resolve(process.cwd(), ...segments);

module.exports = {
  resolveFromRoot,
};
