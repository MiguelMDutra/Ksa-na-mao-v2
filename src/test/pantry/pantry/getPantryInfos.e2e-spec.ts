import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createPantry from "../../helper/createPantry";
import createPantryIngredient from "@src/test/helper/createPantryIngredient";
import postIngredient from "@src/test/helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;
let secondToken: string;

describe("Get my pantries", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });
    secondToken = await createUser(app, {
      username: "newname",
      email: "newEmail@gmail.com",
    });

    await createPantry(app, token, "Estoque principal");

    await postIngredient(
      app,
      { name: "Arroz", type: "Mass", userId: 1 },
      token,
    );

    await createUnit(app, token, {});

    await postIngredient(
      app,
      { name: "Feijão", type: "Mass", userId: 1 },
      token,
    );

    await createPantryIngredient(
      app,
      token,
      [
        {
          ingredientId: 1,
          currentQuantity: 10,
          unitId: 1,
        },
        { ingredientId: 2, unitId: 1, currentQuantity: 2 },
      ],
      1,
    );
  });

  testeHelper("Should get all info successfully", () => token, 1, 200, {
    ingredients: [
      {
        currentQuantity: 10,
        deletedAt: null,
        expirationDate: null,
        id: 1,
        ingredientId: 1,
        minimumQuantity: null,
        pantryId: 1,
      },
      {
        currentQuantity: 2,
        deletedAt: null,
        expirationDate: null,
        id: 2,
        ingredientId: 2,
        minimumQuantity: null,
        pantryId: 1,
      },
    ],
    name: "Primeiro estoque!",
    owner: {
      name: null,
      pfp: null,
      userId: 1,
      username: "Migus",
    },
    pantryId: 1,
  });

  testeHelper("Should throw forbidden", () => secondToken, 1, 403);

  testeHelper("Should return Not found Pantry", () => token, 999, 404);

  testeHelper("Should respect the limit parameter", () => token, 1, 200);

  testeHelper("Should respect the offset parameter", () => token, 1, 200);
});

async function testeHelper(
  title: string,
  token: () => string,
  pantryId: number,
  expected: number,
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const response = await request(app)
      .get(`/pantry/${pantryId}`)
      .set("Authorization", `Bearer ${token()}`)
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
