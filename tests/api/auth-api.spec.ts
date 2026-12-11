
import { expect, test } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";

import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";

// Load .env from project root
const envPath = path.resolve(__dirname, "../../.env");

const envResult = dotenv.config({
    path: envPath,
});

// Environment configuration check
const BASE_URL = (
    process.env.API_BASE_URL || Routes.BASE_URL
).replace(/\/+$/, "");

const USERNAME = process.env.USERNAMETEST;
const PASSWORD = process.env.PASSWORD;

// Debug environment configuration
console.log("Environment Path:", envPath);
console.log("Environment Loaded:", !envResult.error);
console.log("Loaded Environment Keys:", Object.keys(envResult.parsed || {}));

console.log("API Base URL:", BASE_URL);
console.log("Username Loaded:", Boolean(USERNAME));
console.log("Password Loaded:", Boolean(PASSWORD));

test.use({ trace: "off" });

test.describe("FakeStore Authentication API Tests", () => {

    test("POST - Login with valid credentials @master @sanity @api", async ({ request }) => {

        // Validate environment variables
        if (!USERNAME || !PASSWORD) {
            throw new Error(
                "USERNAME or PASSWORD is missing. Please check the root .env file."
            );
        }

        // Send login request
        const response = await request.post(
            `${BASE_URL}${Routes.AUTH_LOGIN}`,
            {
                data: {
                    username: USERNAME,
                    password: PASSWORD,
                },
            }
        );

        // Validate status code
        expect(
            response.status(),
            "Valid credentials should return HTTP 200."
        ).toBe(201);

        // Validate response body
        const responseBody = await response.json() as {
            token?: unknown;
        };

        expect(
            typeof responseBody.token,
            "Response token should be a string."
        ).toBe("string");

        expect(
            (responseBody.token as string).length,
            "Response token should not be empty."
        ).toBeGreaterThan(0);
    });


    test("POST - Login with invalid credentials @master @regression @api", async ({ request }) => {

        // Generate invalid credentials
        const payload = RandomDataUtil.generateInvalidLoginPayload();

        // Send login request
        const response = await request.post(
            `${BASE_URL}${Routes.AUTH_LOGIN}`,
            {
                data: payload,
            }
        );

        // Validate unauthorized response
        expect(
            response.status(),
            "Invalid credentials should return HTTP 401."
        ).toBe(401);

        // Validate error response
        const errorMessage = await response.text();

        expect(
            errorMessage.trim(),
            "API should return the expected invalid-login message."
        ).toBe("username or password is incorrect");
    });

});
