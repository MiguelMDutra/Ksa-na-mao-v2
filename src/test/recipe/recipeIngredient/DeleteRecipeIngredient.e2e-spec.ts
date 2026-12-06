import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createUnit from "@src/test/helper/createUnit";
import createIngredient from "../../helper/postIngredient";
import createRecipe from "@src/test/helper/createRecipe";

let token: string;

describe("Delete recipe ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );

    await createRecipe(app, token, {
      title: "Meu jantar",
      description: "Receita original",
      recipeIngredients: [
        { recipeId: 1, unitId: 1, ingredientId: 1, quantity: 2 },
      ],
      isPublic: true,
      category: "Jantar",
    });
  });

  test("Should throw Forbidden when recipe does not belong to user", async () => {
    const otherUserToken = await createUser(app, {
      username: "migus2",
      email: "email@gmail.com",
      role: "admin",
    });

    const response = await request(app)
      .delete("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${otherUserToken}`)
      .expect(403);

    assert.ok(response.body.message);
  });

  testHelper(
    "Should delete a recipe ingredient successfully",
    () => token,
    1,
    1,
    200,
  );

  testHelper(
    "Should throw NotFound when recipe does not exist",
    () => token,
    999,
    1,
    404,
    { message: "A receita não existe." },
  );

  testHelper(
    "Should throw NotFound when ingredient does not exist in recipe",
    () => token,
    1,
    999,
    404,
    { message: "O ingrediente não existe na receita." },
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .delete("/recipes/1/ingredients/1")
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testHelper(
  title: string,
  token: () => string,
  recipeId: number,
  ingredientId: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .delete(`/recipes/${recipeId}/ingredients/${ingredientId}`)
      .set("Authorization", `Bearer ${token()}`)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
