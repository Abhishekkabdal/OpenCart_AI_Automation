import { Locator, Page } from "@playwright/test";

export class AdminLoginPage {
  private readonly page: Page;
  private readonly adminUrl: string;

  // Locators
  private readonly usernameField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly dashboardHeading: Locator;

  constructor(page: Page, adminUrl: string) {
    this.page = page;
    this.adminUrl = adminUrl;

    // Initialize locators with CSS selectors
    this.usernameField = page.getByRole("textbox", { name: "Username" });
    this.passwordField = page.getByRole("textbox", { name: "Password" });
    this.loginButton = page.getByRole("button", { name: /Login/ });
    this.dashboardHeading = page.getByRole("heading", { name: "Dashboard", exact: true });
  }

  /**
   * Opens the OpenCart administration login page.
   */
  async open(): Promise<void> {
    await this.page.goto(this.adminUrl);
  }

  /**
   * Signs in to the administration portal.
   * @param username - Configured administrator username
   * @param password - Configured administrator password
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameField.fill(username);
    await this.passwordField.fill(password);
    await this.loginButton.click();
  }

  /**
   * Checks that the admin dashboard is displayed.
   * @returns Promise<boolean> - true when the dashboard heading is visible
   */
  async isDashboardDisplayed(): Promise<boolean> {
    return this.dashboardHeading.isVisible();
  }
}
