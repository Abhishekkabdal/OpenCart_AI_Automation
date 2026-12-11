import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import dotenv from "dotenv";
import { test, expect } from "../../fixtures/pageFixtures";
import { CustomerRegistration } from "../../pages/RegistrationPage";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { executeQuery } from "../../utils/dbClient";

dotenv.config();

test.use({ trace: "off", screenshot: "off", video: "off" });

interface CustomerRecord extends RowDataPacket {
  firstname: string;
  lastname: string;
  email: string;
  status: number;
  date_added: Date | string;
}

const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

test(
  "Register a customer and verify it in admin and MySQL @master @regression @db @end-to-end",
  async ({
    adminCustomersPage,
    adminLoginPage,
    homePage,
    registrationPage,
  }) => {
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
      throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD must be configured.");
    }

    const customer: CustomerRegistration = {
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email: RandomDataUtil.getEmail().replace("@", `+${Date.now()}@`),
      telephone: RandomDataUtil.getPhoneNumber(),
      password: RandomDataUtil.getPassword(14),
    };
    let registrationAttempted = false;

    try {
      await test.step("1) Register a unique customer through the storefront", async () => {
        expect(await homePage.isHomePageDisplayed()).toBeTruthy();
        await homePage.clickRegister();
        expect(await registrationPage.isRegistrationPageDisplayed()).toBeTruthy();

        registrationAttempted = true;
        await registrationPage.registerCustomer(customer);
        expect(await registrationPage.isAccountCreated()).toBeTruthy();
      });

      await test.step("2) Find and validate the customer in the admin portal", async () => {
        await adminLoginPage.open();
        await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
        expect(await adminLoginPage.isDashboardDisplayed()).toBeTruthy();

        await adminCustomersPage.openCustomerList();
        const customerRow = await adminCustomersPage.findCustomerByEmail(customer.email);

        expect(customerRow, `Expected one admin customer row for ${customer.email}.`)
          .not.toBeNull();
        expect(customerRow).toContain(`${customer.firstName} ${customer.lastName}`);
        expect(customerRow).toContain(customer.email);
        expect(customerRow).toContain("Enabled");
      });

      await test.step("3) Verify the customer record in MySQL", async () => {
        console.log("Starting MySQL database validation...");
        const [customerRows] = await executeQuery<CustomerRecord[]>(
          `SELECT firstname, lastname, email, status, date_added
           FROM oc_customer
           WHERE email = ?`,
          [customer.email],
        );


        expect(
          customerRows,
          `Expected exactly one MySQL customer record for ${customer.email}.`,
        ).toHaveLength(1);

        const customerRecord = customerRows[0];
        expect(customerRecord).toBeDefined();
        if (!customerRecord) {
          throw new Error(`No MySQL customer record found for ${customer.email}.`);
        }

        

        expect(customerRecord.firstname).toBe(customer.firstName);
        expect(customerRecord.lastname).toBe(customer.lastName);
        expect(customerRecord.email).toBe(customer.email);
        expect(customerRecord.status).toBe(1);
        expect(customerRecord.date_added).toBeTruthy();
      });

      console.log("Customer registration validated in the storefront, admin, and MySQL.");
    } finally {
      if (registrationAttempted) {
        await test.step("4) Clean up the generated customer record", async () => {
          await executeQuery<ResultSetHeader>(
            "DELETE FROM oc_customer WHERE email = ?",
            [customer.email],
          );
        });
      }
    }
  },
);
