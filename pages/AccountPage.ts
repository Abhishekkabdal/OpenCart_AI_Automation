import { Locator, Page } from "@playwright/test";

export class AccountPage {
  // Locators
  private readonly heading: Locator;

  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.heading = page
      .locator("#content")
      .getByRole("heading", { name: "My Account", exact: true });
  }

  /**
   * Checks that the authenticated account dashboard is displayed.
   * @returns Promise<boolean> - true when the account heading is visible
   */
  async isMyAccountPageDisplayed(): Promise<boolean> {
    try {
      await this.heading.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("My Account heading was not visible.");
      return false;
    }
  }
}
