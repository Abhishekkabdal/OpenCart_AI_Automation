const { finalizeReport, resetReportFinalization } = require("./allure");

class AllureReportReporter {
  onBegin() {
    resetReportFinalization();
  }

  async onEnd() {
    await finalizeReport();
  }
}

module.exports = AllureReportReporter;
