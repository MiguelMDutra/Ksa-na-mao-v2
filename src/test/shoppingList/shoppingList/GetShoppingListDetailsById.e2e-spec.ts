import test, { before, describe } from "node:test";
import request from "supertest";
import app from "@src/app";
import createUser from "@src/test/helper/createUser";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import assert from "node:assert";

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

  testHelper("Get info successfully", 1, 200, () => token, {
    Pantry: {
      memberships: [],
      name: "Primeiro estoque!",
    },
    deletedAt: null,
    name: "Primeiro estoque!",
    pantryId: 1,
    shoppingListId: 1,
    user: {
      name: null,
      username: "Migus",
    },
    userId: 1,
  });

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
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const token = getToken();
    const response = await request(app)
      .get(`/pantries/${pantryIdParam}/shopping-lists/`)
      .set("Authorization", `Bearer ${token}`)
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
