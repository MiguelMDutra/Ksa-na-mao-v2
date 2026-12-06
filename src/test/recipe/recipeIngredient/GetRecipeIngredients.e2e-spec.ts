import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";
import createRecipe from "@src/test/helper/createRecipe";
import { RecipeIngredientsCreate } from "@src/core/types/recipe/RecipeIngredient.types";

let token: string;
let token2: string;

describe("Get recipe ingredients", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );

    await createIngredient(
      app,
      { userId: 1, name: "Feijao", type: "Solido", isPublic: true },
      token,
    );

    await createRecipe(app, token, {
      title: "Meu jantar",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });

    await createRecipe(app, token, {
      title: "Meu almoço",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 2, quantity: 3 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Almoço",
    });

    await createRecipe(app, token2, {
      title: "Meu jantar privado",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: false,
      category: "Jantar",
    });
  });

  testHelper(
    "Should get recipe ingredients successfully",
    () => token,
    1,
    200,
    1,
  );

  testHelper(
    "Should get recipe ingredients from public recipe",
    () => token2,
    1,
    200,
    1,
  );

  testHelper(
    "Should throw Forbidden when accessing private recipe",
    () => token,
    3,
    403,
  );

  testHelper(
    "Should throw Forbidden when recipe does not exist",
    () => token,
    999,
    403,
  );
});

async function testHelper(
  title: string,
  token: () => string,
  recipeId: number,
  expected: number,
  limit?: number,
  page?: number,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .get(
        `/recipes/${recipeId}/ingredients?limit=${limit ?? 20}&page=${page ?? 1}`,
      )
      .set("Authorization", `Bearer ${token()}`)
      .expect(expected);

    if (expected === 200) {
      assert.ok(Array.isArray(response.body));
    }
  });
}
