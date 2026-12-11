import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import type { Cart } from "../../api/types";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("FakeStore Carts API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, "");
  const USER_ID = Number(process.env.USER_ID);
  const PRODUCT_ID = Number(process.env.PRODUCT_ID);
  const CART_ID = Number(process.env.CART_ID);
  const LIMIT = Number(process.env.LIMIT);
  const START_DATE = process.env.START_DATE ?? "";
  const END_DATE = process.env.END_DATE ?? "";

  function cartUrl(route: string): string {
    return `${BASE_URL}${route}`;
  }

  function expectCartFields(cart: Cart, context: string): void {
    expect(cart.id, `${context}: id should be a positive number.`).toBeGreaterThan(0);
    expect(cart.userId, `${context}: userId should be a positive number.`).toBeGreaterThan(0);
    expect(cart.products, `${context}: products should be an array.`).toEqual(expect.any(Array));
    cart.products.forEach((product) => {
      expect(product.productId, `${context}: productId should be a positive number.`).toBeGreaterThan(0);
      expect(product.quantity, `${context}: quantity should be a positive number.`).toBeGreaterThan(0);
    });
  }

  test("GET - All carts @master @sanity @api", async ({ request }) => {
    const response = await request.get(cartUrl(Routes.GET_ALL_CARTS));

    expect(response.status(), "The carts endpoint should respond successfully.").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "The response should be a cart array.").toBe(true);
    expect(carts.length, "At least one cart should be returned.").toBeGreaterThan(0);
    carts.forEach((cart, index) => expectCartFields(cart, `Cart ${index + 1}`));
  });

  test("GET - Cart by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(cartUrl(route));

    expect(response.status(), "The requested cart should be found.").toBe(200);

    const cart = await response.json() as Cart;
    expect(cart.id, "The returned ID should match the requested cart.").toBe(CART_ID);
    expectCartFields(cart, "Requested cart");
  });

  test("GET - Carts by date range @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CARTS_BY_DATE_RANGE
      .replace("{startdate}", encodeURIComponent(START_DATE))
      .replace("{enddate}", encodeURIComponent(END_DATE));
    const response = await request.get(cartUrl(route));

    expect(response.status(), "The date-filtered carts request should succeed.").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "The response should be a cart array.").toBe(true);
    expect(carts.length, "At least one cart should match the configured date range.").toBeGreaterThan(0);

    const start = new Date(`${START_DATE}T00:00:00.000Z`).getTime();
    const end = new Date(`${END_DATE}T23:59:59.999Z`).getTime();
    carts.forEach((cart) => {
      const cartDate = new Date(cart.date).getTime();
      expect(Number.isNaN(cartDate), "Each cart should contain a parseable date.").toBe(false);
      expect(cartDate, "Cart date should not precede the requested range.").toBeGreaterThanOrEqual(start);
      expect(cartDate, "Cart date should not exceed the requested range.").toBeLessThanOrEqual(end);
    });
  });

  test("GET - Carts by user @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USER_CART.replace("{userId}", String(USER_ID));
    const response = await request.get(cartUrl(route));

    expect(response.status(), "The user carts request should succeed.").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "The response should be a cart array.").toBe(true);
    expect(carts.length, "At least one cart should belong to the configured user.").toBeGreaterThan(0);
    carts.forEach((cart) => {
      expect(cart.userId, "Every returned cart should belong to the requested user.").toBe(USER_ID);
    });
  });

  test("GET - Carts with limit @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CARTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(cartUrl(route));

    expect(response.status(), "The limited carts request should succeed.").toBe(200);

    const carts = await response.json() as Cart[];
    expect(Array.isArray(carts), "The response should be a cart array.").toBe(true);
    expect(carts.length, "The response count should match the requested limit.").toBe(LIMIT);
  });

  for (const order of ["asc", "desc"] as const) {
    test(`GET - Carts sorted ${order}ending @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_CARTS_SORTED.replace("{order}", order);
      const response = await request.get(cartUrl(route));

      expect(response.status(), `The ${order}ending carts request should succeed.`).toBe(200);

      const carts = await response.json() as Cart[];
      expect(Array.isArray(carts), "The response should be a cart array.").toBe(true);
      expect(carts.length, "At least one cart is needed to validate sorting.").toBeGreaterThan(0);

      const cartIds = carts.map((cart) => cart.id);
      const comparator = order === "asc"
        ? (left: number, right: number) => left - right
        : (left: number, right: number) => right - left;

      expect(cartIds, `Cart IDs should be sorted ${order}ending.`)
        .toEqual([...cartIds].sort(comparator));
    });
  }

  test("POST - Create cart @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateCartPayload(USER_ID, PRODUCT_ID);
    let createdCartId: number | undefined;

    try {
      const response = await request.post(cartUrl(Routes.CREATE_CART), { data: payload });
      expect(response.status(), "The cart should be created.").toBe(201);

      const created = await response.json() as Cart;
      createdCartId = created.id;
      expect(created.id, "The create response should contain a cart ID.").toBeGreaterThan(0);
      expect(created.userId, "The created cart should use the submitted user ID.").toBe(USER_ID);
      expect(created.products, "The created cart should contain the submitted products.")
        .toEqual(payload.products);
    } finally {
      if (createdCartId !== undefined) {
        const cleanup = await request.delete(
          cartUrl(Routes.DELETE_CART.replace("{id}", String(createdCartId))),
        );
        expect(cleanup.status(), "The created cart should be removed after the test.").toBe(200);
      }
    }
  });

  test("PUT - Update cart quantity @master @regression @api", async ({ request }) => {
    const getRoute = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const existingResponse = await request.get(cartUrl(getRoute));
    expect(existingResponse.status(), "The cart selected for update should exist.").toBe(200);

    const existingCart = await existingResponse.json() as Cart;
    expect(existingCart.products.length, "The cart should contain a product to update.").toBeGreaterThan(0);

    const existingProduct = existingCart.products[0];
    const payload = RandomDataUtil.generateUpdatedCartPayload(
      existingCart.userId,
      existingProduct.productId,
    );
    payload.products[0].quantity = existingProduct.quantity + 1;

    const updateRoute = Routes.UPDATE_CART.replace("{id}", String(CART_ID));
    const response = await request.put(cartUrl(updateRoute), { data: payload });
    expect(response.status(), "The cart update should succeed.").toBe(200);

    const updated = await response.json() as Cart;
    expect(updated.id, "The response ID should match the requested cart.").toBe(CART_ID);
    expect(updated.products[0].productId, "The updated cart should retain the selected product.")
      .toBe(existingProduct.productId);
    expect(updated.products[0].quantity, "The product quantity should increase by one.")
      .toBe(existingProduct.quantity + 1);
  });

  test("DELETE - Cart by ID @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_CART.replace("{id}", String(CART_ID));
    const response = await request.delete(cartUrl(route));

    expect(response.status(), "The cart delete request should succeed.").toBe(200);

    const deleted = await response.json() as Cart;
    expect(deleted.id, "The response should identify the deleted cart.").toBe(CART_ID);
  });
});
