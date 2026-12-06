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

describe("Get recipes", () => {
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
        { unitId: 1, ingredientId: 2, quantity: 2 },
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

    await createRecipe(app, token, {
      title: "Meu jantar 2",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });

    await createRecipe(app, token, {
      title: "Meu jantar 3",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });

    await createRecipe(app, token, {
      title: "Meu jantar 4",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });
  });

  testHelper("Should get all public recipes successfully", 200, [
    "Meu jantar",
    "Meu almoço",
    "Meu jantar 2",
    "Meu jantar 3",
    "Meu jantar 4",
  ]);

  testHelper("Should not return private recipes", 200, [
    "Meu jantar",
    "Meu almoço",
    "Meu jantar 2",
    "Meu jantar 3",
    "Meu jantar 4",
  ]);

  testHelper("Should respect pagination limit", 200, ["Meu jantar"], "1");

  testHelper("Should respect pagination page", 200, ["Meu almoço"], "1", "2");

  testHelper(
    "Should return an empty array when page exceeds recipes count",
    200,
    [],
    "1",
    "101",
  );
});

async function testHelper(
  title: string,
  expected: number,
  expectedTitles?: string[],
  limit?: string,
  page?: string,
): Promise<void> {
  await test(title, async () => {
    const query = new URLSearchParams();

    if (limit !== undefined) query.set("limit", limit);
    if (page !== undefined) query.set("page", page);

    const response = await request(app)
      .get(`/recipes?limit=${limit ?? 20}&page=${page ?? 1}`)
      .expect(expected);

    if (expectedTitles !== undefined) {
      assert.deepStrictEqual(
        response.body.map((recipe: { title: string }) => recipe.title),
        expectedTitles,
      );
    }
  });
}
