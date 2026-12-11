import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createUnit from "@src/test/helper/createUnit";
import createIngredient from "../../helper/postIngredient";
import createPantry from "../../helper/createPantry";
import createPantryIngredients from "../../helper/createPantryIngredient";
import createRecipe from "@src/test/helper/createRecipe";

let token: string;

describe("Make a recipe", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Mass", isPublic: true },
      token,
    );

    await createPantry(app, token, "Minha despensa");

    await createPantryIngredients(
      app,
      token,
      [
        {
          ingredientId: 1,
          currentQuantity: 3,
          minimumQuantity: 2,
          unitId: 1,
        },
      ],
      1,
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

  test("Should make a recipe successfully", async () => {
    const response = await request(app)
      .post("/recipes/1/make/1/servings/1")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    assert.strictEqual(
      response.body.message,
      "Receita feita com sucesso! Bom apetite!",
    );

    assert.ok(response.body.preparationRecord);
    assert.strictEqual(response.body.preparationRecord.recipeId, 1);
    assert.strictEqual(response.body.preparationRecord.userId, 1);
  });

  testHelper(
    "Should throw BadRequest when recipe does not exist",
    () => token,
    999,
    1,
    1,
    400,
    { message: "Essa receita não existe" },
  );

  testHelper(
    "Should throw BadRequest when user does not have enough ingredients",
    () => token,
    1,
    1,
    2,
    400,
    { message: "Você não consegue fazer essa receita!" },
  );

  testHelper(
    "Should throw BadRequest when servings is invalid",
    () => token,
    1,
    1,
    0,
    400,
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post("/recipes/1/make/1/servings/1")
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testHelper(
  title: string,
  token: () => string,
  recipeId: number,
  pantryId: number,
  servings: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .post(`/recipes/${recipeId}/make/${pantryId}/servings/${servings}`)
      .set("Authorization", `Bearer ${token()}`)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
