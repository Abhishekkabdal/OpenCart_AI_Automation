/**
 * Test Case: OpenCart customer login with external test data
 *
 * Tags: @master @regression @web @datadriven
 *
 * Steps:
 * 1) Open the customer login page.
 * 2) Submit each external data row without replacing blank values.
 * 3) Validate the result against the row's expected outcome.
 */

import path from "path";
import { test, expect } from "../../fixtures/pageFixtures";
import { DataProvider } from "../../utils/DataReader";
import * as allure from "allure-js-commons";

type LoginTestData = {
  testName: string;
  email: string;
  password: string;
  expected: "success" | "failure";
};

const loginTestData = DataProvider.readJson(
  path.resolve(__dirname, "../../testdata/opencart_logindata.json"),
) as LoginTestData[];

loginTestData.forEach((testData, index) => {
  test(
    `${testData.testName} row ${index + 1} @master @regression @web @datadriven`,
    async ({ accountPage, homePage, loginPage }) => {
      await allure.description(
        "Checks customer login behavior using one row from the external OpenCart data file.",
      );
      await allure.epic("OpenCart storefront");
      await allure.feature("Customer authentication");
      await allure.story(testData.expected === "success" ? "Valid login" : "Rejected login");
      await allure.severity(testData.expected === "success" ? "critical" : "normal");

      await test.step("1) Open the customer login page", async () => {
        await homePage.clickLogin();
      });

      await test.step("2) Submit the row credentials", async () => {
        await loginPage.login(testData.email, testData.password);
      });

      await test.step("3) Validate the expected login result", async () => {
        if (testData.expected === "success") {
          await expect
            .poll(() => accountPage.isMyAccountPageDisplayed())
            .toBeTruthy();
        } else {
          await expect
            .poll(() => loginPage.isLoginWarningDisplayed())
            .toBeTruthy();
          expect(await accountPage.isMyAccountPageDisplayed()).toBeFalsy();
        }
      });
    },
  );
});
