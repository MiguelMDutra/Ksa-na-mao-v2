import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;
let token2: string;

describe("Create recipe ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      role: "admin",
      username: "OutroUsuario",
      email: "outroemail@gmail.com",
    });

    await createUnit(app, token, {});

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Solido", isPublic: true },
      token,
    );

    await createIngredient(
      app,
      { userId: 1, name: "Feijão", type: "Solido", isPublic: true },
      token,
    );

    await request(app)
      .post("/recipes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Meu jantar",
        recipeIngredients: [{ unitId: 1, ingredientId: 1, quantity: 2 }],
        isPublic: true,
        category: "Jantar",
      })
      .expect(201);
  });

  const validData = {
    unitId: 1,
    ingredientId: 2,
    quantity: 3,
  };

  testHelper(
    "Should create a recipe ingredient successfully",
    validData,
    () => token,
    201,
  );

  test("Should throw error when ingredient does not exist", async () => {
    const invalidData = {
      ...validData,
      ingredientId: 999,
    };

    const response = await request(app)
      .post("/recipes/1/ingredients")
      .set("Authorization", `Bearer ${token}`)
      .send(invalidData);

    assert.notStrictEqual(response.status, 201);
  });

  test("Should throw error when unit does not exist", async () => {
    const invalidData = {
      ...validData,
      unitId: 999,
    };

    const response = await request(app)
      .post("/recipes/1/ingredients")
      .set("Authorization", `Bearer ${token}`)
      .send(invalidData);

    assert.notStrictEqual(response.status, 201);
  });

  test("Should throw error when recipe does not exist", async () => {
    const response = await request(app)
      .post("/recipes/999/ingredients")
      .set("Authorization", `Bearer ${token}`)
      .send(validData);

    assert.notStrictEqual(response.status, 201);
  });

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post("/recipes/1/ingredients")
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });

  test("Should throw error when another user tries to add an ingredient", async () => {
    const response = await request(app)
      .post("/recipes/1/ingredients")
      .set("Authorization", `Bearer ${token2}`)
      .send(validData);

    assert.notStrictEqual(response.status, 201);
  });
});

async function testHelper(
  title: string,
  data: object,
  token: () => string,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .post("/recipes/1/ingredients")
      .set("Authorization", `Bearer ${token()}`)
      .send([data])
      .expect(expected);

    if (strict !== undefined) {
      assert.deepStrictEqual(response.body, strict);
    }
  });
}
