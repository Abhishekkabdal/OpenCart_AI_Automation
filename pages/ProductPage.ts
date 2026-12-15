import { Locator, Page } from "@playwright/test";

export class ProductPage {
  private readonly page: Page;

  // Locators
  private readonly quantityField: Locator;
  private readonly priceHeading: Locator;
  private readonly addToCartButton: Locator;
  private readonly addToCartMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.quantityField = page.getByRole("textbox", { name: "Qty" });
    this.priceHeading = page.getByRole("heading", { level: 2 });
    this.addToCartButton = page.getByRole("button", { name: "Add to Cart", exact: true });
    this.addToCartMessage = page.getByText(/Success: You have added/);
  }

  /**
   * Checks that the requested product details are displayed.
   * @param productName - Expected product heading
   * @returns Promise<boolean> - true when the product heading is visible
   */
  async isProductDisplayed(productName: string): Promise<boolean> {
    try {
      await this.page
        .getByRole("heading", { name: productName, exact: true, level: 1 })
        .waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error(`Product heading for "${productName}" was not visible.`);
      return false;
    }
  }

  /**
   * Reads the displayed product price.
   * @returns Promise<string> - Product price text
   */
  async getProductPrice(): Promise<string> {
    return this.priceHeading.innerText();
  }

  /**
   * Adds the requested quantity of this product to the shopping cart.
   * @param quantity - Quantity to add
   */
  async addToCart(quantity: string): Promise<void> {
    await this.quantityField.fill(quantity);
    await this.addToCartButton.click();
  }

  /**
   * Checks that the product-added confirmation is visible.
   * @returns Promise<boolean> - true when the confirmation appears
   */
  async isProductAddedToCart(): Promise<boolean> {
    try {
      await this.addToCartMessage.waitFor({ state: "visible", timeout: 10000 });
      return true;
    } catch {
      console.error("Product-added confirmation was not visible.");
      return false;
    }
  }
}
