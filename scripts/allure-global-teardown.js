const { finalizeReport } = require("./allure");

async function globalTeardown() {
  await finalizeReport();
}

module.exports = globalTeardown;
