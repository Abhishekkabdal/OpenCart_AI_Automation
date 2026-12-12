import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import * as allure from "allure-js-commons";

test(
  "Customer registration flow",
  {
    tag: ["@master", "@e2e"],
  },
  async ({ accountPage, homePage, registrationPage }) => {
    await allure.description(
      "Registers a unique customer and verifies the account-created confirmation and account page.",
    );
    await allure.epic("OpenCart storefront");
    await allure.feature("Customer registration");
    await allure.story("Create a customer account");
    await allure.severity("critical");

    const customer = {
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email: RandomDataUtil.getEmail().replace("@", `+${Date.now()}@`),
      telephone: RandomDataUtil.getPhoneNumber(),
      password: RandomDataUtil.getPassword(14),
    };

    await test.step("1) Open the storefront and navigate to registration", async () => {
      await expect.poll(() => homePage.isHomePageDisplayed()).toBeTruthy();
      await homePage.clickRegister();
      await expect.poll(() => registrationPage.isRegistrationPageDisplayed()).toBeTruthy();
    });

    await test.step("2) Submit valid, unique customer details", async () => {
      await registrationPage.registerCustomer(customer);
    });

    await test.step("3) Verify account creation confirmation", async () => {
      await expect.poll(() => registrationPage.isAccountCreated()).toBeTruthy();
    });

    await test.step("4) Continue to the newly created customer account", async () => {
      await registrationPage.continueFromConfirmation();
      await expect.poll(() => accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });
  },
);
