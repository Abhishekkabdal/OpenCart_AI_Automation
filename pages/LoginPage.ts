import { Locator, Page } from "@playwright/test";

export class LoginPage {
  // Locators
  private readonly emailField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly loginWarning: Locator;

  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.emailField = page.getByPlaceholder("E-Mail Address");
    this.passwordField = page.getByPlaceholder("Password");
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.loginWarning = page.getByText(
      /Warning: No match for E-Mail Address and\/or Password\.|Warning: Your account has exceeded allowed number of login attempts\.\s*Please try again in 1 hour\./,
    );
  }

  /**
   * Logs in with the supplied customer credentials.
   * @param email - Customer email address
   * @param password - Customer password
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailField.fill(email.trim() ? email : "");
    await this.passwordField.fill(password.trim() ? password : "");
    await this.loginButton.click();
  }

  /**
   * Checks that OpenCart rejected the login credentials.
   * @returns Promise<boolean> - true when the login warning is visible
   */
  async isLoginWarningDisplayed(): Promise<boolean> {
    return this.loginWarning.isVisible();
  }
}
