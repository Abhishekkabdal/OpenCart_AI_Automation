const { spawn } = require("node:child_process");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const PLAYWRIGHT_CLI = require.resolve("@playwright/test/cli");

function runPlaywright(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [PLAYWRIGHT_CLI, "test", ...args], {
      cwd: ROOT,
      stdio: "inherit",
      env: process.env,
      windowsHide: false,
    });

    child.once("error", (error) => {
      console.error(`Could not start Playwright: ${error.message}`);
      resolve(1);
    });
    child.once("close", (code, signal) => {
      resolve(code ?? (signal === "SIGINT" ? 130 : 1));
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const headlessIndex = args.indexOf("--headless");

  if (headlessIndex !== -1) {
    args.splice(headlessIndex, 1);
    process.env.PLAYWRIGHT_HEADLESS = "true";
  }

  const testExitCode = await runPlaywright(args);
  process.exitCode = testExitCode;
}

main().catch((error) => {
  console.error(`Test runner failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
  process.exitCode = 1;
});
