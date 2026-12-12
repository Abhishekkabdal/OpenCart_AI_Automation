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
    return await this.logoutMessage.isVisible();
  }

  /**
   * Returns to the storefront after logging out.
   */
  async continueToStore(): Promise<void> {
    await this.continueLink.click();
  }
}
