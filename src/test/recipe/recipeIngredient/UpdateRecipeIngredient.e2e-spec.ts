import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { RecipeIngredientsUpdate } from "@src/core/types/recipe/RecipeIngredient.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createUnit from "@src/test/helper/createUnit";
import createIngredient from "../../helper/postIngredient";

let token: string;

describe("Update recipe ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    await createUnit(app, token, {
      abbreviation: "ml",
      name: "mililitro",
      type: "Volume",
    });

    await createUnit(app, token, {
      abbreviation: "L",
      name: "Litro",
      type: "Volume",
    });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Mass", isPublic: true },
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
    quantity: 5,
    unitId: 1,
  } as RecipeIngredientsUpdate;

  testHelper(
    "Should update a recipe ingredient successfully",
    validData,
    () => token,
    1,
    1,
    200,
  );

  test("Should throw Forbidden when recipe does not belong to user", async () => {
    const otherUserToken = await createUser(app, {
      username: "migus2",
      email: "email@gmail.com",
      role: "admin",
    });

    const response = await request(app)
      .put("/recipes/1/ingredients/1")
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
    1,
    400,
    { message: "Nada foi atualizado!" },
  );

  test("Should throw BadRequest when both fields are null", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({
        quantity: null,
        unitId: null,
      })
      .expect(400);

    assert.deepStrictEqual(response.body, {
      message: "Os dois campos são nulos!",
    });
  });

  test("Should throw BadRequest when ingredient does not exist in recipe", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/999")
      .set("Authorization", `Bearer ${token}`)
      .send(validData)
      .expect(400);

    assert.deepStrictEqual(response.body, {
      message: "Esse ingrediente não existe.",
    });
  });

  test("Should throw BadRequest when recipe does not exist", async () => {
    const response = await request(app)
      .put("/recipes/999/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send(validData)
      .expect(400);

    assert.ok(response.body.message);
  });

  test("Should throw BadRequest when unit does not exist", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({
        quantity: 5,
        unitId: 999,
      })
      .expect(400);

    assert.ok(response.body.message);
  });

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });

  test("Should update only quantity successfully", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 8 })
      .expect(200);

    assert.ok(response.body);
  });

  test("Should update only unitId successfully", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ unitId: 2 })
      .expect(200);

    assert.ok(response.body);
  });

  test("Should throw BadRequest when quantity is unchanged", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 8 })
      .expect(400);

    assert.deepStrictEqual(response.body, {
      message: "Nada foi atualizado!",
    });
  });

  test("Should throw BadRequest when unitId is unchanged", async () => {
    const response = await request(app)
      .put("/recipes/1/ingredients/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ unitId: 2 })
      .expect(400);

    assert.deepStrictEqual(response.body, {
      message: "Nada foi atualizado!",
    });
  });
});

async function testHelper(
  title: string,
  data: RecipeIngredientsUpdate,
  token: () => string,
  recipeId: number,
  ingredientId: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .put(`/recipes/${recipeId}/ingredients/${ingredientId}`)
      .set("Authorization", `Bearer ${token()}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
