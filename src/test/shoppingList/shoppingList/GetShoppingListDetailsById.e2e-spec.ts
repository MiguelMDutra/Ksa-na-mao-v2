import test, { before, describe } from "node:test";
import request from "supertest";
import app from "@src/app";
import createUser from "@src/test/helper/createUser";
import { clearDatabase } from "@src/test/helper/clearDataBase";

let token: string;
let token2: string;

describe("GetShoppingListDetailsById", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });
  });

  testHelper("Get info successfully", 1, 200, () => token);

  testHelper(
    "Should not be capable of getting info of other user shopping list",
    2,
    403,
    () => token,
  );

  testHelper("Shopping list doesn`t exists", 999, 403, () => token2);
});

async function testHelper(
  title: string,
  pantryIdParam: number,
  expected: number,
  getToken: () => string,
): Promise<void> {
  await test(title, async () => {
    const token = getToken();
    await request(app)
      .get(`/pantries/${pantryIdParam}/shopping-lists/`)
      .set("Authorization", `Bearer ${token}`)
      .expect(expected);
  });
}
