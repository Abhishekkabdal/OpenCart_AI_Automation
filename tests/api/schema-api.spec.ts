import Ajv from "ajv";
import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import path from "node:path";
import { Routes } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";

dotenv.config();

test.describe("FakeStore Response Schema API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, "");
  const PRODUCT_ID = Number(process.env.PRODUCT_ID);
  const USER_ID = Number(process.env.USER_ID);
  const CART_ID = Number(process.env.CART_ID);
  const ajv = new Ajv({ allErrors: true });

  test("GET - Product response matches schema @master @regression @api", async ({ request }) => {
    const schema = DataProvider.readJson(
      path.resolve(__dirname, "../../api/schemas/product_api_schema.json"),
    );
    const validate = ajv.compile(schema);
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), "The product schema sample should be available.").toBe(200);

    const responseBody = await response.json();
    const isValid = validate(responseBody);
    expect(isValid, `Product schema validation errors: ${ajv.errorsText(validate.errors)}`).toBe(true);
  });

  test("GET - User response matches schema @master @regression @api", async ({ request }) => {
    const schema = DataProvider.readJson(
      path.resolve(__dirname, "../../api/schemas/user_api_schema.json"),
    );
    const validate = ajv.compile(schema);
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), "The user schema sample should be available.").toBe(200);

    const responseBody = await response.json();
    const isValid = validate(responseBody);
    expect(isValid, `User schema validation errors: ${ajv.errorsText(validate.errors)}`).toBe(true);
  });

  test("GET - Cart response matches schema @master @regression @api", async ({ request }) => {
    const schema = DataProvider.readJson(
      path.resolve(__dirname, "../../api/schemas/cart_api_schema.json"),
    );
    const validate = ajv.compile(schema);
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), "The cart schema sample should be available.").toBe(200);

    const responseBody = await response.json();
    const isValid = validate(responseBody);
    expect(isValid, `Cart schema validation errors: ${ajv.errorsText(validate.errors)}`).toBe(true);
  });
});
