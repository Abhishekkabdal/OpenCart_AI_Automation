import { Locator, Page } from "@playwright/test";

export class LogoutPage {
  // Locators
  private readonly logoutMessage: Locator;
  private readonly continueLink: Locator;

  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.logoutMessage = page.getByText(
      "You have been logged off your account. It is now safe to leave the computer.",
      { exact: true },
    );
    this.continueLink = page.getByRole("link", { name: "Continue", exact: true });
  }

  /**
   * Checks that the logout confirmation is displayed.
   * @returns Promise<boolean> - true when the logout message is visible
   */
  async isLogoutSuccessful(): Promise<boolean> {
    try {
      await this.logoutMessage.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("Logout confirmation message was not visible.");
      return false;
    }
  }

  /**
   * Returns to the storefront after logging out.
   */
  async continueToStore(): Promise<void> {
    await this.continueLink.click();
  }
}
