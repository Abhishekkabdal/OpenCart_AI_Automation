import { Locator, Page } from "@playwright/test";

export class CartPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly totalRow: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole("heading", { name: /^Shopping Cart/ });
    this.totalRow = page
      .getByRole("row")
      .filter({ has: page.getByText("Total:", { exact: true }) });
  }

  /**
   * Checks that the shopping cart is displayed.
   * @returns Promise<boolean> - true when the cart heading is visible
   */
  async isCartDisplayed(): Promise<boolean> {
    try {
      await this.heading.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("Shopping cart heading was not visible.");
      return false;
    }
  }

  /**
   * Checks whether a product appears in the cart.
   * @param productName - Product name to find
   * @returns Promise<boolean> - true when the product row is visible
   */
  async isProductInCart(productName: string): Promise<boolean> {
    try {
      await this.getProductRow(productName).waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error(`Cart row for "${productName}" was not visible.`);
      return false;
    }
  }

  /**
   * Reads the quantity of a product in the cart.
   * @param productName - Product name in the cart
   * @returns Promise<string> - Cart quantity
   */
  async getProductQuantity(productName: string): Promise<string> {
    return this.getProductRow(productName).getByRole("textbox").inputValue();
  }

  /**
   * Reads the unit price of a product in the cart.
   * @param productName - Product name in the cart
   * @returns Promise<string> - Unit price text
   */
  async getProductPrice(productName: string): Promise<string> {
    return this.getProductRow(productName).getByRole("cell").nth(4).innerText();
  }

  /**
   * Reads the grand total from the cart summary.
   * @returns Promise<string> - Cart total text
   */
  async getCartTotal(): Promise<string> {
    return this.totalRow.getByRole("cell").nth(1).innerText();
  }

  private getProductRow(productName: string): Locator {
    return this.page
      .getByRole("row")
      .filter({ has: this.page.getByRole("link", { name: productName, exact: true }) });
  }
}
