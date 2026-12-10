import test, { before, describe } from "node:test";
import request from "supertest";
import app from "@src/app";
import createUser from "@src/test/helper/createUser";
import { clearDatabase } from "@src/test/helper/clearDataBase";

let token: string;
let token2: string;

describe("UpdateShoppingListDetailsById", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });
  });

  const validData = {
    name: "new name",
  };

  testHelper("Update name successfully", 1, 200, () => token, validData);

  testHelper(
    "Should not be capable of updating another user's shopping list",
    2,
    403,
    () => token,
    validData,
  );

  testHelper("Shopping list doesn't exist", 999, 403, () => token2, validData);

  testHelper(
    "Should return 400 when nothing is changed",
    1,
    400,
    () => token,
    {},
  );
});

async function testHelper(
  title: string,
  pantryIdParam: number,
  expected: number,
  getToken: () => string,
  data: object,
): Promise<void> {
  await test(title, async () => {
    const userToken = getToken();

    await request(app)
      .put(`/pantries/${pantryIdParam}/shopping-lists`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(data)
      .expect(expected);
  });
}
