const { generateReport, openReport } = require("./allure");

async function main() {
  await generateReport();

  if (process.argv.includes("--open")) {
    if (process.env.CI || process.env.ALLURE_AUTO_OPEN === "false") {
      console.log("Skipping automatic report launch in CI or when ALLURE_AUTO_OPEN=false.");
      return;
    }

    await openReport();
  }
}

main().catch((error) => {
  console.error(`Allure reporting failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
  process.exitCode = 1;
});
