import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { RecipeCreate } from "@src/core/types/recipe/recipe/Recipe.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;

describe("Create recipe", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );
  });

  const validData = {
    title: "Meu jantar",
    description: undefined,
    recipeIngredients: [{ unitId: 1, ingredientId: 1, quantity: 2 }],
    isPublic: true,
    category: "Jantar",
  } as RecipeCreate;

  testHelper(
    "Should create a recipe successfully",
    validData,
    () => token,
    201,
  );

  test("Should throw BadRequest when recipe already exists", async () => {
    const response = await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token}`)
      .send(validData)
      .expect(400);

    assert.deepStrictEqual(response.body, {
      message: "Você já tem uma receita com esse nome!",
    });
  });

  test("Should throw error when ingredient does not exist", async () => {
    const invalidData = {
      ...validData,
      title: "Receita inválida",
      recipeIngredients: [{ unitId: 1, ingredientId: 999, quantity: 2 }],
    };

    const response = await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token}`)
      .send(invalidData);

    assert.notStrictEqual(response.status, 201);
  });

  test("Should throw error when unit does not exist", async () => {
    const invalidData = {
      ...validData,
      title: "Receita sem unidade",
      recipeIngredients: [{ unitId: 999, ingredientId: 1, quantity: 2 }],
    };

    const response = await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token}`)
      .send(invalidData);

    assert.notStrictEqual(response.status, 201);
  });

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post("/recipes")
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testHelper(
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
