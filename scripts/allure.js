const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const RESULTS_DIR = path.join(ROOT, "allure-results");
const REPORT_DIR = path.join(ROOT, "allure-report");
const HISTORY_DIR = path.join(ROOT, ".allure-history");
const ALLURE_CLI = require.resolve("allure-commandline/bin/allure");
let reportFinalized = false;

function directoryHasFiles(directory) {
  return fs.existsSync(directory) && fs.readdirSync(directory).length > 0;
}

function preserveExistingHistory() {
  if (directoryHasFiles(HISTORY_DIR)) {
    return;
  }

  for (const candidate of [
    path.join(REPORT_DIR, "history"),
    path.join(RESULTS_DIR, "history"),
  ]) {
    if (directoryHasFiles(candidate)) {
      fs.cpSync(candidate, HISTORY_DIR, { recursive: true });
      return;
    }
  }
}

function prepareAllureResults() {
  resetReportFinalization();
  preserveExistingHistory();
  fs.rmSync(RESULTS_DIR, { recursive: true, force: true });
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
}

function resetReportFinalization() {
  reportFinalized = false;
}

function writeExecutorInfo() {
  const isGitHubActions = Boolean(process.env.GITHUB_ACTIONS);
  const buildNumber = Number(process.env.GITHUB_RUN_NUMBER ?? process.env.BUILD_NUMBER);
  const buildUrl = isGitHubActions && process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : process.env.BUILD_URL;

  const executor = {
    name: isGitHubActions ? "GitHub Actions" : process.env.JENKINS_URL ? "Jenkins" : "Local",
    type: isGitHubActions ? "github" : process.env.JENKINS_URL ? "jenkins" : "local",
    buildName: process.env.GITHUB_WORKFLOW
      ? `${process.env.GITHUB_WORKFLOW} #${process.env.GITHUB_RUN_NUMBER}`
      : process.env.BUILD_TAG ?? `Local run ${new Date().toISOString()}`,
    buildOrder: Number.isFinite(buildNumber) && buildNumber > 0 ? buildNumber : Date.now(),
    buildUrl,
    reportName: "Playwright Allure Report",
    reportUrl: buildUrl,
  };

  fs.writeFileSync(
    path.join(RESULTS_DIR, "executor.json"),
    JSON.stringify(executor, null, 2),
    "utf8",
  );
}

function runAllure(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [ALLURE_CLI, ...args], {
      cwd: ROOT,
      stdio: "inherit",
      windowsHide: true,
    });

    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Allure ${args[0]} failed with exit code ${code ?? signal ?? "unknown"}.`));
    });
  });
}

function restoreHistory() {
  const resultsHistory = path.join(RESULTS_DIR, "history");
  fs.rmSync(resultsHistory, { recursive: true, force: true });

  if (directoryHasFiles(HISTORY_DIR)) {
    fs.cpSync(HISTORY_DIR, resultsHistory, { recursive: true });
  }
}

function saveGeneratedHistory() {
  const generatedHistory = path.join(REPORT_DIR, "history");

  if (!directoryHasFiles(generatedHistory)) {
    return;
  }

  fs.rmSync(HISTORY_DIR, { recursive: true, force: true });
  fs.cpSync(generatedHistory, HISTORY_DIR, { recursive: true });
}

async function generateReport() {
  preserveExistingHistory();

  const hasResults = fs.existsSync(RESULTS_DIR)
    && fs.readdirSync(RESULTS_DIR).some((file) => file.endsWith("-result.json"));

  if (!hasResults) {
    throw new Error("No Allure test result files found. Run Playwright tests before generating the report.");
  }

  restoreHistory();
  writeExecutorInfo();
  await runAllure(["generate", RESULTS_DIR, "--clean", "--report-dir", REPORT_DIR]);

  if (!fs.existsSync(path.join(REPORT_DIR, "index.html"))) {
    throw new Error("Allure completed without creating allure-report/index.html.");
  }

  saveGeneratedHistory();
  console.log(`Allure report generated: ${REPORT_DIR}`);
}

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = http.createServer();

    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();

      if (!address || typeof address === "string") {
        server.close();
        reject(new Error("Could not allocate a local port for the Allure report."));
        return;
      }

      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(address.port);
      });
    });
  });
}

function requestReport(url) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, (response) => {
      response.resume();
      resolve(response.statusCode !== undefined && response.statusCode >= 200 && response.statusCode < 400);
    });

    request.setTimeout(1000, () => request.destroy(new Error("Allure report readiness check timed out.")));
    request.once("error", reject);
  });
}

async function waitForReport(url, child) {
  const deadline = Date.now() + 15000;
  let lastError = "No response received.";

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Allure server exited before becoming ready with code ${child.exitCode}.`);
    }

    try {
      if (await requestReport(`${url}/index.html`)) {
        return;
      }

      lastError = "The report server returned an unsuccessful status.";
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Allure report server did not become ready at ${url}: ${lastError}`);
}

async function openReport() {
  if (!fs.existsSync(path.join(REPORT_DIR, "index.html"))) {
    throw new Error("Cannot open the Allure report because allure-report/index.html is missing.");
  }

  const port = await getAvailablePort();
  const url = `http://127.0.0.1:${port}`;
  const child = spawn(
    process.execPath,
    [ALLURE_CLI, "open", "--host", "127.0.0.1", "--port", String(port), REPORT_DIR],
    {
      cwd: ROOT,
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    },
  );

  await new Promise((resolve, reject) => {
    child.once("spawn", resolve);
    child.once("error", reject);
  });
  child.unref();
  await waitForReport(url, child);
  console.log(`Allure report is live at ${url}`);
}

async function finalizeReport() {
  if (reportFinalized) {
    return;
  }

  await generateReport();

  if (!process.env.CI && process.env.ALLURE_AUTO_OPEN !== "false") {
    await openReport();
  } else {
    console.log("Skipping automatic report launch in CI or when ALLURE_AUTO_OPEN=false.");
  }

  reportFinalized = true;
}

module.exports = {
  finalizeReport,
  generateReport,
  openReport,
  prepareAllureResults,
  resetReportFinalization,
};
