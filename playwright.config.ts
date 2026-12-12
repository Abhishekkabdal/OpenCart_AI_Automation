import path from "node:path";
import os from "node:os";
import dotenv from "dotenv";
import { defineConfig, devices } from "@playwright/test";

dotenv.config({ path: path.resolve(__dirname, ".env") });

const webAppHost = process.env.WEB_APP_URL
  ? new URL(process.env.WEB_APP_URL).host
  : "not configured";
const apiHost = process.env.API_BASE_URL
  ? new URL(process.env.API_BASE_URL).host
  : "not configured";

export default defineConfig({
  timeout: 30 * 1000,
  testDir: "./tests",
  globalSetup: "./scripts/allure-global-setup.js",
  globalTeardown: "./scripts/allure-global-teardown.js",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "reports" }],
    ["junit", { outputFile: "reports/results.xml" }],
    [
      "allure-playwright",
      {
        resultsDir: "allure-results",
        detail: true,
        reportAnnotations: true,
        reportMatchers: true,
        suiteTitle: true,
        environmentInfo: {
          application: "OpenCart and FakeStore API",
          environment: process.env.APP_ENV ?? (process.env.CI ? "ci" : "local"),
          webAppHost,
          apiHost,
          nodeVersion: process.version,
          operatingSystem: `${process.platform} ${os.release()}`,
        },
        globalLabels: {
          framework: "Playwright",
          language: "TypeScript",
        },
        categories: [
          {
            name: "Assertion failures",
            messageRegex: ".*(AssertionError|expect).*",
            matchedStatuses: ["failed"],
          },
          {
            name: "Automation and timeout failures",
            messageRegex: ".*(TimeoutError|locator\\.|strict mode violation).*",
            matchedStatuses: ["failed", "broken"],
          },
          {
            name: "Environment and browser failures",
            messageRegex: ".*(ECONNREFUSED|ECONNRESET|net::ERR|Target closed).*",
            matchedStatuses: ["failed", "broken"],
          },
        ],
      },
    ],
    ["./scripts/allure-report-reporter.js"],
  ],
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    headless: process.env.PLAYWRIGHT_HEADLESS === "true" || Boolean(process.env.CI),
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    permissions: ["geolocation"],
  },
  grep: /@master/,
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
