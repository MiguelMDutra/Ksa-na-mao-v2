import test, { before, describe } from "node:test";
import request from "supertest";
import app from "@src/app";
import createUser from "@src/test/helper/createUser";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import assert from "node:assert";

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

  testHelper("Update name successfully", 1, 200, () => token, validData, {
    message: "Atualização feita com sucesso!",
    shoppingList: {
      Pantry: {
        memberships: [],
        name: "Primeiro estoque!",
      },
      deletedAt: null,
      name: validData.name,
      pantryId: 1,
      shoppingListId: 1,
      user: {
        name: null,
        pfp: null,
        username: "Migus",
      },
      userId: 1,
    },
  });

  testHelper(
    "Should not be capable of updating another user's shopping list",
    2,
    403,
    () => token,
    validData,
  );

  const invalidData = {
    name: "new name",
    userId: 3,
  };

  testHelper(
    "user being promoted doesn`t exists",
    2,
    404,
    () => token,
    invalidData,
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
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const userToken = getToken();

    const response = await request(app)
      .put(`/pantries/${pantryIdParam}/shopping-lists`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
