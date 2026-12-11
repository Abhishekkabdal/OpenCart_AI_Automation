import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import type { Product } from "../../api/types";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("FakeStore Products API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, "");
  const PRODUCT_ID = Number(process.env.PRODUCT_ID);
  const LIMIT = Number(process.env.LIMIT);
  const CATEGORY = "electronics";

  function productUrl(route: string): string {
    return `${BASE_URL}${route}`;
  }

  function expectProductFields(product: Product, context: string): void {
    expect(product.id, `${context}: id should be a positive number.`).toBeGreaterThan(0);
    expect(product.title, `${context}: title should be present.`).toBeTruthy();
    expect(product.price, `${context}: price should be a non-negative number.`).toBeGreaterThanOrEqual(0);
    expect(product.category, `${context}: category should be present.`).toBeTruthy();
    expect(product.image, `${context}: image should be present.`).toBeTruthy();
  }

  test("GET - All products @master @sanity @api", async ({ request }) => {
    const response = await request.get(productUrl(Routes.GET_ALL_PRODUCTS));

    expect(response.status(), "The products endpoint should respond successfully.").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "The response should be a product array.").toBe(true);
    expect(products.length, "At least one product should be returned.").toBeGreaterThan(0);
    products.forEach((product, index) => expectProductFields(product, `Product ${index + 1}`));
  });

  test("GET - Product by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(productUrl(route));

    expect(response.status(), "The requested product should be found.").toBe(200);

    const product = await response.json() as Product;
    expect(product.id, "The returned ID should match the requested product.").toBe(PRODUCT_ID);
    expectProductFields(product, "Requested product");
  });

  test("GET - Products with limit @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(productUrl(route));

    expect(response.status(), "The limited products request should succeed.").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "The response should be a product array.").toBe(true);
    expect(products.length, "The response count should match the requested limit.").toBe(LIMIT);
  });

  for (const order of ["asc", "desc"] as const) {
    test(`GET - Products sorted ${order}ending @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_PRODUCTS_SORTED.replace("{order}", order);
      const response = await request.get(productUrl(route));

      expect(response.status(), `The ${order}ending products request should succeed.`).toBe(200);

      const products = await response.json() as Product[];
      expect(Array.isArray(products), "The response should be a product array.").toBe(true);
      expect(products.length, "At least one product is needed to validate sorting.").toBeGreaterThan(0);

      const productIds = products.map((product) => product.id);
      const comparator = order === "asc"
        ? (left: number, right: number) => left - right
        : (left: number, right: number) => right - left;

      expect(productIds, `Product IDs should be sorted ${order}ending.`)
        .toEqual([...productIds].sort(comparator));
    });
  }

  test("GET - All product categories @master @sanity @api", async ({ request }) => {
    const response = await request.get(productUrl(Routes.GET_ALL_CATEGORIES));

    expect(response.status(), "The product categories request should succeed.").toBe(200);

    const categories = await response.json() as string[];
    expect(Array.isArray(categories), "The response should be an array of categories.").toBe(true);
    expect(categories.length, "At least one category should be returned.").toBeGreaterThan(0);
    categories.forEach((category) => expect(category).toBeTruthy());
  });

  test("GET - Products by category @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace("{category}", encodeURIComponent(CATEGORY));
    const response = await request.get(productUrl(route));

    expect(response.status(), "The category products request should succeed.").toBe(200);

    const products = await response.json() as Product[];
    expect(Array.isArray(products), "The response should be a product array.").toBe(true);
    expect(products.length, `At least one ${CATEGORY} product should be returned.`).toBeGreaterThan(0);
    products.forEach((product) => {
      expect(product.category, "Every returned product should match the requested category.")
        .toBe(CATEGORY);
    });
  });

  test("POST - Create product @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateProductPayload();
    let createdProductId: number | undefined;

    try {
      const response = await request.post(productUrl(Routes.CREATE_PRODUCT), { data: payload });
      expect(response.status(), "The product should be created.").toBe(201);

      const created = await response.json() as Product;
      createdProductId = created.id;
      expect(created.id, "The create response should contain a product ID.").toBeGreaterThan(0);
      expect(created).toMatchObject(payload);
    } finally {
      if (createdProductId !== undefined) {
        const cleanup = await request.delete(
          productUrl(Routes.DELETE_PRODUCT.replace("{id}", String(createdProductId))),
        );
        expect(cleanup.status(), "The created product should be removed after the test.").toBe(200);
      }
    }
  });

  test("PUT - Update product @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUpdatedProductPayload();
    const route = Routes.UPDATE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.put(productUrl(route), { data: payload });

    expect(response.status(), "The product update should succeed.").toBe(200);

    const updated = await response.json() as Product;
    expect(updated.id, "The response ID should match the requested product.").toBe(PRODUCT_ID);
    expect(updated).toMatchObject(payload);
  });

  test("DELETE - Product by ID @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.delete(productUrl(route));

    expect(response.status(), "The product delete request should succeed.").toBe(200);

    const deleted = await response.json() as Product;
    expect(deleted.id, "The response should identify the deleted product.").toBe(PRODUCT_ID);
  });
});
