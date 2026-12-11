const { generateReport, openReport } = require("./allure");

async function globalTeardown() {
  await generateReport();

  if (!process.env.CI && process.env.ALLURE_AUTO_OPEN !== "false") {
    await openReport();
  } else {
    console.log("Skipping automatic report launch in CI or when ALLURE_AUTO_OPEN=false.");
  }
}

module.exports = globalTeardown;
