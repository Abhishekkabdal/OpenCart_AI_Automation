const { prepareAllureResults } = require("./allure");

async function globalSetup() {
  prepareAllureResults();
}

module.exports = globalSetup;
