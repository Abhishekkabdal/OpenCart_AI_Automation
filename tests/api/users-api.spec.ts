import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import type { User, UserPayload } from "../../api/types";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

test.describe("FakeStore Users API Tests", () => {
  const BASE_URL = (process.env.API_BASE_URL || Routes.BASE_URL).replace(/\/+$/, "");
  const USER_ID = Number(process.env.USER_ID);
  const LIMIT = Number(process.env.LIMIT);

  function userUrl(route: string): string {
    return `${BASE_URL}${route}`;
  }

  function expectUserFields(user: User, context: string): void {
    expect(user.id, `${context}: id should be a positive number.`).toBeGreaterThan(0);
    expect(user.username, `${context}: username should be present.`).toBeTruthy();
    expect(user.email, `${context}: email should be present.`).toBeTruthy();
  }

  test("GET - All users @master @sanity @api", async ({ request }) => {
    const response = await request.get(userUrl(Routes.GET_ALL_USERS));

    expect(response.status(), "The users endpoint should respond successfully.").toBe(200);

    const users = await response.json() as User[];
    expect(Array.isArray(users), "The response should be a user array.").toBe(true);
    expect(users.length, "At least one user should be returned.").toBeGreaterThan(0);
    users.forEach((user, index) => expectUserFields(user, `User ${index + 1}`));
  });

  test("GET - User by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(userUrl(route));

    expect(response.status(), "The requested user should be found.").toBe(200);

    const user = await response.json() as User;
    expect(user.id, "The returned ID should match the requested user.").toBe(USER_ID);
    expectUserFields(user, "Requested user");
  });

  test("GET - Users with limit @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USERS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(userUrl(route));

    expect(response.status(), "The limited users request should succeed.").toBe(200);

    const users = await response.json() as User[];
    expect(Array.isArray(users), "The response should be a user array.").toBe(true);
    expect(users.length, "The response count should match the requested limit.").toBe(LIMIT);
  });

  for (const order of ["asc", "desc"] as const) {
    test(`GET - Users sorted ${order}ending @master @regression @api`, async ({ request }) => {
      const route = Routes.GET_USERS_SORTED.replace("{order}", order);
      const response = await request.get(userUrl(route));

      expect(response.status(), `The ${order}ending users request should succeed.`).toBe(200);

      const users = await response.json() as User[];
      expect(Array.isArray(users), "The response should be a user array.").toBe(true);
      expect(users.length, "At least one user is needed to validate sorting.").toBeGreaterThan(0);

      const userIds = users.map((user) => user.id);
      const comparator = order === "asc"
        ? (left: number, right: number) => left - right
        : (left: number, right: number) => right - left;

      expect(userIds, `User IDs should be sorted ${order}ending.`)
        .toEqual([...userIds].sort(comparator));
    });
  }

  test("POST - Create user @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserPayload();
    let createdUserId: number | undefined;

    try {
      const response = await request.post(userUrl(Routes.CREATE_USER), { data: payload });
      expect(response.status(), "The user should be created.").toBe(201);

      const created = await response.json() as { id: number };
      createdUserId = created.id;
      expect(created.id, "The create response should contain a generated user ID.").toBeGreaterThan(0);
    } finally {
      if (createdUserId !== undefined) {
        const cleanup = await request.delete(
          userUrl(Routes.DELETE_USER.replace("{id}", String(createdUserId))),
        );
        expect(cleanup.status(), "The created user should be removed after the test.").toBe(200);
      }
    }
  });

  test("PUT - Update user @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserUpdatePayload();
    const route = Routes.UPDATE_USER.replace("{id}", String(USER_ID));
    const response = await request.put(userUrl(route), { data: payload });

    expect(response.status(), "The user update should succeed.").toBe(200);

    const updated = await response.json() as UserPayload;
    expect(updated).toMatchObject(payload);
  });

  test("DELETE - User by ID @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_USER.replace("{id}", String(USER_ID));
    const response = await request.delete(userUrl(route));

    expect(response.status(), "The user delete request should succeed.").toBe(200);

    const deleted = await response.json() as { id: number };
    expect(deleted.id, "The response should identify the deleted user.").toBe(USER_ID);
  });
});
