import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import type { Cart, Product, UserPayload } from "../../api/types";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("FakeStore CRUD API Workflows", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, "");
  const USER_ID = Number(process.env.USER_ID);
  const PRODUCT_ID = Number(process.env.PRODUCT_ID);

  test("POST, PUT, DELETE - Product workflow @master @regression @end-to-end @api", async ({ request }) => {
    const payload = RandomDataUtil.generateProductPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

    expect(createResponse.status(), "The product workflow should start by creating a product.").toBe(201);

    const created = await createResponse.json() as Product;
    expect(created.id, "The created product should provide an ID for later operations.").toBeGreaterThan(0);

    const updatedPayload = RandomDataUtil.generateUpdatedProductPayload();
    const updateRoute = Routes.UPDATE_PRODUCT.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });

    expect(updateResponse.status(), "The created product should be updated.").toBe(200);

    const updated = await updateResponse.json() as Product;
    expect(updated.id, "The update should target the created product.").toBe(created.id);
    expect(updated).toMatchObject(updatedPayload);

    const deleteRoute = Routes.DELETE_PRODUCT.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "The same product should be deleted at the end of the workflow.").toBe(200);
  });

  test("POST, PUT, DELETE - User workflow @master @regression @end-to-end @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

    expect(createResponse.status(), "The user workflow should start by creating a user.").toBe(201);

    const created = await createResponse.json() as { id: number };
    expect(created.id, "The created user should provide an ID for later operations.").toBeGreaterThan(0);

    const updatedPayload = RandomDataUtil.generateUserUpdatePayload();
    const updateRoute = Routes.UPDATE_USER.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });

    expect(updateResponse.status(), "The created user should be updated.").toBe(200);

    const updated = await updateResponse.json() as UserPayload;
    expect(updated).toMatchObject(updatedPayload);

    const deleteRoute = Routes.DELETE_USER.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "The same user should be deleted at the end of the workflow.").toBe(200);
  });

  test("POST, PUT, DELETE - Cart workflow @master @regression @end-to-end @api", async ({ request }) => {
    const payload = RandomDataUtil.generateCartPayload(USER_ID, PRODUCT_ID);
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

    expect(createResponse.status(), "The cart workflow should start by creating a cart.").toBe(201);

    const created = await createResponse.json() as Cart;
    expect(created.id, "The created cart should provide an ID for later operations.").toBeGreaterThan(0);
    expect(created.userId, "The created cart should use the submitted user ID.").toBe(USER_ID);
    expect(created.products, "The created cart should contain the submitted products.").toEqual(payload.products);
    expect(created.products.length, "The created cart should contain a product to update.").toBeGreaterThan(0);

    const updatedPayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID, PRODUCT_ID);
    updatedPayload.products[0].quantity = created.products[0].quantity + 1;
    const updateRoute = Routes.UPDATE_CART.replace("{id}", String(created.id));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });

    expect(updateResponse.status(), "The created cart should be updated.").toBe(200);

    const updated = await updateResponse.json() as Cart;
    expect(updated.id, "The update should target the created cart.").toBe(created.id);
    expect(updated.products[0].productId).toBe(PRODUCT_ID);
    expect(updated.products[0].quantity, "The workflow should increase the product quantity.")
      .toBe(created.products[0].quantity + 1);

    const deleteRoute = Routes.DELETE_CART.replace("{id}", String(created.id));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
    expect(deleteResponse.status(), "The same cart should be deleted at the end of the workflow.").toBe(200);
  });
});
