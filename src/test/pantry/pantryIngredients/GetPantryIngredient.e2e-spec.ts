import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import postIngredient from "@src/test/helper/postIngredient";
import createPantryIngredient from "@src/test/helper/createPantryIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;
let token2: string;

describe("Get pantry ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });
    token2 = await createUser(app, {
      username: "newname",
      email: "newEmail@gmail.com",
    });

    await postIngredient(
      app,
      { name: "arroz", type: "Mass", userId: 1 },
      token,
    );

    await createUnit(app, token, {});

    await postIngredient(
      app,
      { name: "feijao", type: "Mass", userId: 1 },
      token,
    );

    await createPantryIngredient(
      app,
      token,
      [
        {
          ingredientId: 1,
          currentQuantity: 10,
          unitId: 1,
        },
      ],
      1,
    );

    await createPantryIngredient(
      app,
      token,
      [
        {
          ingredientId: 2,
          currentQuantity: 67,
          unitId: 1,
        },
      ],
      1,
    );
  });

  testeHelper("Get ingredients sucessfully", () => token, 200, [
    {
      currentQuantity: 10,
      deletedAt: null,
      expirationDate: null,
      id: 1,
      ingredient: {
        name: "arroz",
        type: "Mass",
      },
      ingredientId: 1,
      minimumQuantity: null,
      pantryId: 1,
    },
    {
      currentQuantity: 67,
      deletedAt: null,
      expirationDate: null,
      id: 2,
      ingredient: {
        name: "feijao",
        type: "Mass",
      },
      ingredientId: 2,
      minimumQuantity: null,
      pantryId: 1,
    },
  ]);

  testeHelper(
    "Should throw Forbidden when user does not belong to pantry",
    () => token2,
    403,
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .get(`/pantry/1/ingredients`)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testeHelper(
  title: string,
  token: () => string,
  expected: number,
  strict?: object,
  pantryId?: number,
): Promise<void> {
  const p = pantryId ?? 1;
  await test(title, async () => {
    const response = await request(app)
      .get(`/pantry/${p}/ingredients`)
      .set("Authorization", `Bearer ${token()}`)
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
