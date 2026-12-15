import { Locator, Page } from "@playwright/test";

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly accountMenu: Locator;
  private readonly searchBox: Locator;
  private readonly shoppingCartLink: Locator;
  private readonly featuredHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.accountMenu = page.getByRole("link", { name: /My Account/ }).first();
    this.searchBox = page.getByRole("textbox", { name: "Search" });
    this.shoppingCartLink = page.getByRole("link", { name: /Shopping Cart/ }).first();
    this.featuredHeading = page.getByRole("heading", { name: "Featured", exact: true });
  }

  /**
   * Checks that the storefront home page is displayed.
   * @returns Promise<boolean> - true when the featured products are visible
   */
  async isHomePageDisplayed(): Promise<boolean> {
    try {
      await this.featuredHeading.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("Home page featured heading was not visible.");
      return false;
    }
  }

  /**
   * Opens the customer account menu.
   */
  async openAccountMenu(): Promise<void> {
    await this.accountMenu.click();
  }

  /**
   * Opens the registration page from the account menu.
   */
  async clickRegister(): Promise<void> {
    await this.openAccountMenu();
    await this.page.getByRole("link", { name: "Register", exact: true }).click();
  }

  /**
   * Opens the login page from the account menu.
   */
  async clickLogin(): Promise<void> {
    await this.openAccountMenu();
    await this.page.getByRole("link", { name: "Login", exact: true }).click();
  }

  /**
   * Logs out through the account menu.
   */
  async clickLogout(): Promise<void> {
    await this.openAccountMenu();
    await this.page
      .locator("#top-links")
      .getByRole("link", { name: "Logout", exact: true })
      .click();
  }

  /**
   * Searches the product catalog.
   * @param productName - Product name to search for
   */
  async searchForProduct(productName: string): Promise<void> {
    await this.searchBox.fill(productName);
    await Promise.all([
      this.page.waitForURL(/route=product\/search/),
      this.searchBox.press("Enter"),
    ]);
  }

  /**
   * Opens the shopping cart.
   */
  async openShoppingCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }
}
