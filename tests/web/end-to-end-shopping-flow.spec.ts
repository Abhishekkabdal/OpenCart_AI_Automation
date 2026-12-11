/**
 * Test Case: End-to-end customer shopping flow
 *
 * Tags: @master @sanity @regression @web @end-to-end
 *
 * Steps:
 * 1) Register a new customer.
 * 2) Log out and log in with the new credentials.
 * 3) Search for a known product and add it to the cart.
 * 4) Validate the cart product, quantity, price, and total.
 */

import { test, expect } from "../../fixtures/pageFixtures";
import { AccountPage } from "../../pages/AccountPage";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { Helper } from "../../utils/helper";
import * as allure from "allure-js-commons";

test(
  "End-to-end customer shopping flow @master @sanity @regression @web @end-to-end",
  async ({
    accountPage,
    cartPage,
    homePage,
    loginPage,
    logoutPage,
    productPage,
    registrationPage,
    searchResultsPage,
  }) => {
    await allure.description(
      "Registers a new customer, verifies re-authentication, and validates a product in the shopping cart.",
    );
    await allure.epic("OpenCart storefront");
    await allure.feature("Customer shopping");
    await allure.story("Complete registered customer purchase");
    await allure.severity("critical");

    const customer = {
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email: RandomDataUtil.getEmail().replace("@", `+${Date.now()}@`),
      telephone: RandomDataUtil.getPhoneNumber(),
      password: RandomDataUtil.getPassword(14),
    };
    const product = Helper.getProductDetails();

    await test.step("1) Open the storefront and register a new customer", async () => {
      expect(await homePage.isHomePageDisplayed()).toBeTruthy();
      await homePage.clickRegister();
      expect(await registrationPage.isRegistrationPageDisplayed()).toBeTruthy();
      await registrationPage.registerCustomer(customer);
      expect(await registrationPage.isAccountCreated()).toBeTruthy();
    });

    await test.step("2) Log out of the new account", async () => {
      await registrationPage.continueFromConfirmation();
      expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
      await homePage.clickLogout();
      expect(await logoutPage.isLogoutSuccessful()).toBeTruthy();
      await logoutPage.continueToStore();
    });

    await test.step("3) Log in again with the new customer credentials", async () => {
      await homePage.clickLogin();
      await loginPage.login(customer.email, customer.password);
      expect(await accountPage.isMyAccountPageDisplayed()).toBeTruthy();
    });

    await test.step("4) Search for the configured product and open its details", async () => {
      await homePage.searchForProduct(product.productName);
      expect(await searchResultsPage.areResultsDisplayed()).toBeTruthy();
      expect(await searchResultsPage.isProductVisible(product.productName)).toBeTruthy();
      await searchResultsPage.openProduct(product.productName);
      expect(await productPage.isProductDisplayed(product.productName)).toBeTruthy();
      expect(await productPage.getProductPrice()).toBe(product.totalPrice);
    });

    await test.step("5) Add the product to the cart and validate cart details", async () => {
      await productPage.addToCart(product.productQuantity);
      await expect.poll(() => productPage.isProductAddedToCart()).toBeTruthy();
      await homePage.openShoppingCart();

      expect(await cartPage.isCartDisplayed()).toBeTruthy();
      expect(await cartPage.isProductInCart(product.productName)).toBeTruthy();
      expect(await cartPage.getProductQuantity(product.productName)).toBe(product.productQuantity);
      expect(await cartPage.getProductPrice(product.productName)).toBe(product.totalPrice);
      expect(await cartPage.getCartTotal()).toBe(product.totalPrice);
    });

    console.log("✅ End-to-end customer shopping flow completed successfully.");
  },
);
