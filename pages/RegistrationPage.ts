import { Locator, Page } from "@playwright/test";

export type CustomerRegistration = {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
};

export class RegistrationPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly emailField: Locator;
  private readonly telephoneField: Locator;
  private readonly passwordField: Locator;
  private readonly passwordConfirmField: Locator;
  private readonly privacyPolicyCheckbox: Locator;
  private readonly continueButton: Locator;
  private readonly accountCreatedHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole("heading", { name: "Register Account", exact: true });
    this.firstNameField = page.getByPlaceholder("First Name");
    this.lastNameField = page.getByPlaceholder("Last Name");
    this.emailField = page.getByPlaceholder("E-Mail");
    this.telephoneField = page.getByPlaceholder("Telephone");
    this.passwordField = page.getByPlaceholder("Password", { exact: true });
    this.passwordConfirmField = page.getByPlaceholder("Password Confirm");
    this.privacyPolicyCheckbox = page.getByRole("checkbox");
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
    this.accountCreatedHeading = page.getByRole("heading", {
      name: "Your Account Has Been Created!",
      exact: true,
    });
  }

  /**
   * Checks that the registration form is displayed.
   * @returns Promise<boolean> - true when the registration heading is visible
   */
  async isRegistrationPageDisplayed(): Promise<boolean> {
    return this.heading.isVisible();
  }

  /**
   * Submits valid customer details and accepts the privacy policy.
   * @param customer - Dynamically generated customer registration details
   */
  async registerCustomer(customer: CustomerRegistration): Promise<void> {
    await this.firstNameField.fill(customer.firstName);
    await this.lastNameField.fill(customer.lastName);
    await this.emailField.fill(customer.email);
    await this.telephoneField.fill(customer.telephone);
    await this.passwordField.fill(customer.password);
    await this.passwordConfirmField.fill(customer.password);
    await this.privacyPolicyCheckbox.check();
    await this.continueButton.click();
  }

  /**
   * Checks that account creation succeeded.
   * @returns Promise<boolean> - true when the confirmation heading is visible
   */
  async isAccountCreated(): Promise<boolean> {
    return this.accountCreatedHeading.isVisible();
  }

  /**
   * Continues from the registration confirmation page.
   */
  async continueFromConfirmation(): Promise<void> {
    await this.page.getByRole("link", { name: "Continue", exact: true }).click();
  }
}
