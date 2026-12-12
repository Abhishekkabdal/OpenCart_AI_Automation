# Allure reporting

Playwright writes raw results to `allure-results/`. The configured report
reporter generates `allure-report/` after each run, including VS Code Test
Explorer runs, then opens it in the default browser outside CI. Global teardown
uses the same finalizer as a fallback without generating duplicate reports.

## Commands

- `npm test` runs the full suite, generates the report, and opens it.
- `npm run test:api` runs only API specs, then reports them.
- `npm test -- tests/web/login-data-driven.spec.ts` runs one spec and reports it.
- `npm run test:headed` runs headed; `npm run test:headless` runs headless.
- `npm run test:smoke` runs tests tagged `@sanity`.
- `npm run test:regression` runs tests tagged `@regression`.
- `npm run test:report` regenerates the report from existing results.
- `npm run test:report:open` regenerates and opens the report.
- `npm test -- --grep @sanity` passes additional Playwright filters.

Both the npm scripts and direct `npx playwright test` runs generate
`allure-report/` after the test run and open it in the default browser outside
CI. A `--reporter` override replaces the configured Allure reporter, so keep
the Allure reporter enabled when overriding reporters.

Failed tests keep Playwright's nonzero exit status, and report-generation
errors are surfaced as run failures. Set `ALLURE_AUTO_OPEN=false` to suppress
the local browser launch.

FakeStore login tests read `USERNAME1` and `PASSWORD` from `.env`; these must
be valid FakeStore demo credentials for the successful-login case.

## Trend history and CI

The overview summarizes only the current run's result files. The Trend graph
compares that run with prior runs, using history stored separately in
`.allure-history/`; clearing `allure-results/` does not remove that history.
GitHub Actions restores and saves this directory through its cache, and uploads
the report and raw results even when tests fail. `CI` runs generate reports but
do not launch a browser.

For Jenkins, archive and restore `.allure-history/` between builds. Keep
`allure-results/` and `allure-report/` as build artifacts when you need raw
evidence or a downloadable HTML report.

Allure Commandline needs Java. The dashboard includes status, duration, suite,
feature, severity, retry, and historical trend views. Browser projects appear
as test parameters. No priority labels are configured in this framework yet.

