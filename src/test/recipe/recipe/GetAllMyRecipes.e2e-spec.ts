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
let token3: string;

describe("Get my recipes", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });

    token3 = await createUser(app, {
      username: "migus3",
      email: "email456@gmail.com",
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

    await createIngredient(
      app,
      { userId: 1, name: "Carninha", type: "Solido", isPublic: true },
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
      title: "Meu jantar com carne",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 3, quantity: 2 },
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });

    await createRecipe(app, token2, {
      title: "Meu Arroz com feijão",
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
        { unitId: 1, ingredientId: 2, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: false,
      category: "Jantar",
    });
  });

  testHelper("Should get all my recipes successfully", () => token, 200, [
    "Meu jantar",
    "Meu jantar com carne",
  ]);

  testHelper(
    "Should not return recipes from another user",
    () => token,
    200,
    ["Meu jantar", "Meu jantar com carne"],
    "Meu Arroz com feijão",
  );

  testHelper(
    "Should return private recipes belonging to the user",
    () => token2,
    200,
    ["Meu Arroz com feijão"],
  );

  testHelper(
    "Should return an empty array when user has no recipes",
    () => token3,
    200,
    [],
  );

  testHelper("Should throw Unauthorized without token", undefined, 401);
});

async function testHelper(
  title: string,
  token: (() => string) | undefined,
  expected: number,
  expectedTitles?: string[],
  forbiddenTitle?: string,
): Promise<void> {
  await test(title, async () => {
    const requestBuilder = request(app).get("/recipes/my");

    if (token) {
      requestBuilder.set("Authorization", `Bearer ${token()}`);
    }

    const response = await requestBuilder.expect(expected);

    if (expectedTitles !== undefined) {
      assert.deepStrictEqual(
        response.body.map((recipe: { title: string }) => recipe.title),
        expectedTitles,
      );
    }

    if (forbiddenTitle !== undefined) {
      const titles = response.body.map(
        (recipe: { title: string }) => recipe.title,
      );

      assert.ok(!titles.includes(forbiddenTitle));
    }

    if (expected === 401) {
      assert.ok(response.body.message);
    }
  });
}
