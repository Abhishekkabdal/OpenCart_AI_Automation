import { test as base, expect } from "@playwright/test";
import dotenv from "dotenv";
import { AccountPage } from "../pages/AccountPage";
import { AdminCustomersPage } from "../pages/AdminCustomersPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
import { CartPage } from "../pages/CartPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { LogoutPage } from "../pages/LogoutPage";
import { ProductPage } from "../pages/ProductPage";
import { RegistrationPage } from "../pages/RegistrationPage";
import { SearchResultsPage } from "../pages/SearchResultsPage";

dotenv.config({ path: ".env.example" });

const APP_URL = process.env.WEB_APP_URL;

if (!APP_URL) {
  throw new Error("WEB_APP_URL must be set in the environment.");
}

type PageFixtures = {
  accountPage: AccountPage;
  adminCustomersPage: AdminCustomersPage;
  adminLoginPage: AdminLoginPage;
  browserLogs: string[];
  cartPage: CartPage;
  homePage: HomePage;
  loginPage: LoginPage;
  logoutPage: LogoutPage;
  productPage: ProductPage;
  registrationPage: RegistrationPage;
  searchResultsPage: SearchResultsPage;
};

export const test = base.extend<PageFixtures>({
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
  adminCustomersPage: async ({ page }, use) => {
    await use(new AdminCustomersPage(page));
  },
  adminLoginPage: async ({ page }, use) => {
    const appUrl = APP_URL.endsWith("/") ? APP_URL : `${APP_URL}/`;
    const adminUrl = new URL("admin/index.php", appUrl).toString();
    await use(new AdminLoginPage(page, adminUrl));
  },
  browserLogs: async ({ page }, use) => {
    const messages: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        messages.push(`[console:${message.type()}] ${message.text()}`);
      }
    });
    page.on("pageerror", (error) => {
      messages.push(`[pageerror] ${error.stack ?? error.message}`);
    });

    await use(messages);
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  homePage: async ({ page }, use) => {
    await page.goto(APP_URL);
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  logoutPage: async ({ page }, use) => {
    await use(new LogoutPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
  searchResultsPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },
});

test.afterEach(async ({ page, context, browserLogs }, testInfo) => {
  if (testInfo.status !== "passed" && testInfo.status !== "skipped") {
    await testInfo.attach("browser-console.log", {
      body: browserLogs.length > 0 ? browserLogs.join("\n") : "No browser warnings or errors were captured.",
      contentType: "text/plain",
    });
  }

  if (!page.isClosed()) {
    await page.close();
  }

  await context.close();
});

export { expect };
