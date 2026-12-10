import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { RecipeUpdate } from "@src/core/types/recipe/recipe/Recipe.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createUnit from "@src/test/helper/createUnit";
import createIngredient from "../../helper/postIngredient";

let token: string;

describe("Update recipe", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );

    await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Meu jantar",
        description: "Receita original",
        recipeIngredients: [{ unitId: 1, ingredientId: 1, quantity: 2 }],
        isPublic: true,
        category: "Jantar",
      })
      .expect(201);
  });

  const validData = {
    title: "Meu almoço",
    description: "Receita atualizada",
    isPublic: true,
    category: "Almoço",
  } as RecipeUpdate;

  testHelper(
    "Should update a recipe successfully",
    validData,
    () => token,
    1,
    200,
    { message: "Receita atualizada com sucesso!" },
  );

  test("Should throw Forbidden when recipe does not belong to user", async () => {
    const otherUserToken = await createUser(app, {
      username: "migus2",
      email: "email@gmail.com",
      role: "admin",
    });

    const response = await request(app)
      .put("/recipes/1")
      .set("Authorization", `Bearer ${otherUserToken}`)
      .send(validData)
      .expect(403);

    assert.ok(response.body.message);
  });

  testHelper(
    "Should throw BadRequest when nothing is updated",
    validData,
    () => token,
    1,
    400,
    { message: "Nada foi atualizado!" },
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .put("/recipes/1")
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testHelper(
  title: string,
  data: RecipeUpdate,
  token: () => string,
  recipeId: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .put(`/recipes/${recipeId}`)
      .set("Authorization", `Bearer ${token()}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
