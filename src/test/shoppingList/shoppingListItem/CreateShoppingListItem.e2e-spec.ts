import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;
let token2: string;
const fakeToken = "abc";

describe("Create shopping list item", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      role: "admin",
      username: "OutroUsuario",
      email: "outroemail@gmail.com",
    });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );

    await createIngredient(
      app,
      { userId: 1, name: "Feijão", type: "Solido", isPublic: true },
      token,
    );
  });

  const validData = {
    shoppingListId: 1,
    unitId: 1,
    ingredientId: 2,
    amount: 3,
  };

  testHelper(
    "Should create an item successfully",
    validData,
    () => token,
    1,
    201,
  );

  const invalidData = {
    ...validData,
    ingredientId: 999,
  };

  testHelper(
    "Should throw error when ingredient does not exist",
    invalidData,
    () => token,
    1,
    404,
  );

  const invalidData2 = {
    ...validData,
    unitId: 999,
  };

  testHelper(
    "Should throw error when unit does not exist",
    invalidData2,
    () => token,
    1,
    404,
  );

  testHelper(
    "Should throw error when shopping list does not exist",
    validData,
    () => token,
    999,
    403,
  );

  testHelper(
    "Should throw Unauthorized without token",
    validData,
    () => fakeToken,
    999,
    500,
  );

  testHelper(
    "Should throw error when another user tries to add an ingredient",
    validData,
    () => token2,
    1,
    403,
  );
});

async function testHelper(
  title: string,
  data: object,
  token: () => string,
  pantryIdParam: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .post(`/pantries/${pantryIdParam}/shopping-list-items`)
      .set("Authorization", `Bearer ${token()}`)
      .send([data])
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
