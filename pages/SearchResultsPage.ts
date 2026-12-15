import { Locator, Page } from "@playwright/test";

export class SearchResultsPage {
  private readonly page: Page;

  // Locators
  private readonly resultsHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.resultsHeading = page.getByRole("heading", {
      name: "Products meeting the search criteria",
      exact: true,
    });
  }

  /**
   * Checks that the named product appears in search results.
   * @param productName - Product name to find
   * @returns Promise<boolean> - true when the product link is visible
   */
  async isProductVisible(productName: string): Promise<boolean> {
    try {
      await this.page
        .getByRole("heading", { name: productName, exact: true })
        .waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error(`Search result for "${productName}" was not visible.`);
      return false;
    }
  }

  /**
   * Opens a product from the search results.
   * @param productName - Product name to open
   */
  async openProduct(productName: string): Promise<void> {
    await this.page
      .getByRole("heading", { name: productName, exact: true })
      .getByRole("link", { name: productName, exact: true })
      .click();
  }

  /**
   * Checks that product search results are displayed.
   * @returns Promise<boolean> - true when the results heading is visible
   */
  async areResultsDisplayed(): Promise<boolean> {
    try {
      await this.resultsHeading.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("Search results heading was not visible.");
      return false;
    }
  }
}
