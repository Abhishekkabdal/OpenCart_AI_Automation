import { Locator, Page } from "@playwright/test";

export class AdminCustomersPage {
  private readonly page: Page;

  // Locators
  private readonly securityNoticeClose: Locator;
  private readonly customersMenu: Locator;
  private readonly customerListLink: Locator;
  private readonly emailFilter: Locator;
  private readonly filterButton: Locator;
  private readonly customerTable: Locator;

  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.securityNoticeClose = page.locator("#modal-security button.close");
    this.customersMenu = page.locator("#menu-customer > a");
    this.customerListLink = page.locator(
      '#menu-customer a[href*="route=customer/customer&"]',
    );
    this.emailFilter = page.getByPlaceholder("E-Mail", { exact: true });
    this.filterButton = page.locator("#button-filter");
    this.customerTable = page.locator("table.table-bordered.table-hover");
    this.page = page;
  }

  /**
   * Opens the customer list from the admin navigation.
   */
  async openCustomerList(): Promise<void> {
    if (await this.securityNoticeClose.isVisible()) {
      await this.securityNoticeClose.click();
    }

    await this.customersMenu.click();
    await this.customerListLink.click();
    await this.page.waitForURL(/route=customer\/customer&user_token=/);
  }

  /**
   * Filters the customer list by email and returns the matching row text.
   * @param email - Unique customer email to search for
   * @returns Promise<string | null> - Matching row text, or null when no unique row exists
   */
  async findCustomerByEmail(email: string): Promise<string | null> {
    await this.emailFilter.fill(email);
    await this.filterButton.click();

    const matchingRows = this.customerTable
      .locator("tbody tr")
      .filter({ hasText: email });

    if (await matchingRows.count() !== 1) {
      return null;
    }

    return (await matchingRows.innerText()).trim();
  }
}
