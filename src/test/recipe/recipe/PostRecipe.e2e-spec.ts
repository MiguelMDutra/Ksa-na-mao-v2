import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { RecipeCreate } from "@src/core/types/recipe/Recipe.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;

describe("Create pantry", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, {});

    createUnit(app, token, {});

    createIngredient(app, {}, token);
  });

  const validData = {
    title: "Meu jantar",
    description: undefined,
    recipeIngredients: [{ unitId: 1, ingredientId: 1, quantity: 2 }],
    isPublic: true,
    category: "Jantar",
  } as RecipeCreate;

  testeHelper(
    "Should create a pantry successfully",
    validData,
    () => token,
    201,
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post("/pantry")
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testeHelper(
  title: string,
  data: RecipeCreate,
  token: () => string,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token()}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
