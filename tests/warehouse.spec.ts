import { expect, test } from "@playwright/test";

const username = process.env.EVAL_TECHNICIAN_USERNAME;
const password = process.env.EVAL_TECHNICIAN_PASSWORD;

test("technician can load and unload a pallet through the running UI and API", async ({
  page,
}) => {
  test.skip(
    !username || !password,
    "EVAL_TECHNICIAN_USERNAME and EVAL_TECHNICIAN_PASSWORD are required.",
  );
  const palletNumber = `PW-${Date.now()}`;
  await page.goto("/");
  await page.getByLabel("Username").fill(username!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "5 × 5 warehouse floor" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Load pallet/ }).click();
  await page.getByLabel("Pallet number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(`BC-${palletNumber}`);
  await page.getByLabel("Item/product name").fill("Playwright synthetic tote");
  await page.getByLabel("Quantity").fill("7");
  const destination = page.getByLabel("Destination storage location");
  await destination.selectOption({ index: 1 });
  const selectedLocation = await destination.inputValue();
  await page.getByRole("button", { name: "Confirm load" }).click();
  await expect(page.getByRole("status")).toContainText(
    `Pallet ${palletNumber} loaded into ${selectedLocation}`,
  );
  await page
    .getByRole("button", {
      name: new RegExp(`${selectedLocation}: occupied`, "i"),
    })
    .click();
  await expect(page.getByText(palletNumber, { exact: true })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Unload pallet" }).click();
  await expect(page.getByRole("status")).toContainText(
    `Pallet ${palletNumber} unloaded via A1`,
  );
  await expect(
    page.getByRole("button", {
      name: new RegExp(`${selectedLocation}: free`, "i"),
    }),
  ).toBeVisible();
});
