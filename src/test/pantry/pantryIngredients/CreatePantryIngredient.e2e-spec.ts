import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { PantryIngredientCreate } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import postIngredient from "@src/test/helper/postIngredient";

let token: string;
let token2: string;

describe("Create pantry ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, {});
    token2 = await createUser(app, {
      username: "newname",
      email: "newEmail@gmail.com",
    });

    await postIngredient(
      app,
      { name: "arroz", type: "Solido", userId: 1 },
      token,
    );
  });

  const validData = [
    {
      ingredientId: 1,
      currentQuantity: 10,
    },
  ] as PantryIngredientCreate[];

  testeHelper(
    "Should create pantry ingredients successfully",
    validData,
    () => token,
    201,
  );

  testeHelper(
    "Should add quantity when pantry ingredient already exists",
    [
      {
        ingredientId: 1,
        currentQuantity: 5,
      },
    ] as PantryIngredientCreate[],
    () => token,
    201,
  );

  testeHelper(
    "Should throw Forbidden when user does not belong to pantry",
    validData,
    () => token2,
    403,
  );

  testeHelper(
    "Should throw BadRequest when ingredients are null",
    null as unknown as PantryIngredientCreate[],
    () => token,
    400,
    {
      message: "Selecione um ingrediente.",
    },
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post(`/pantry/1/ingredients`)
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testeHelper(
  title: string,
  data: PantryIngredientCreate[],
  token: () => string,
  expected: number,
  strict?: object,
  pantryId?: number,
): Promise<void> {
  const p = pantryId ?? 1;
  await test(title, async () => {
    const response = await request(app)
      .post(`/pantry/${p}/ingredients`)
      .set("Authorization", `Bearer ${token()}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
