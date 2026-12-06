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

describe("Get recipe by ID", () => {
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
      description: undefined,
      recipeIngredients: [
        { unitId: 1, ingredientId: 1, quantity: 2 },
      ] as RecipeIngredientsCreate[],
      isPublic: true,
      category: "Jantar",
    });
  });

  test("Should get recipe by ID successfully", async () => {
    const response = await request(app).get("/recipes/1").expect(200);

    assert.strictEqual(response.body.title, "Meu jantar");
    assert.strictEqual(response.body.category, "Jantar");
    assert.strictEqual(response.body.isPublic, true);
  });

  test("Should return 404 when recipe does not exist", async () => {
    await request(app).get("/recipes/999").expect(404);
  });
});
