import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { PantryIngredientCreate } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import postIngredient from "@src/test/helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";

let token: string;
let token2: string;

describe("Create pantry ingredient", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });
    token2 = await createUser(app, {
      username: "newname",
      email: "newEmail@gmail.com",
    });

    await createUnit(app, token, {
      abbreviation: "g",
      name: "grama",
      type: "Mass",
    });

    await createUnit(app, token, {
      abbreviation: "ml",
      name: "ml",
      type: "Volume",
    });

    await createUnit(app, token, {
      abbreviation: "kg",
      name: "Quilo",
      type: "Mass",
    });

    await postIngredient(
      app,
      { name: "arroz", type: "Mass", userId: 1 },
      token,
    );
  });

  const validData = [
    {
      ingredientId: 1,
      currentQuantity: 10,
      unitId: 1,
    },
  ] as PantryIngredientCreate[];

  testeHelper(
    "Should create pantry ingredients successfully",
    validData,
    () => token,
    201,
    {
      message: "Ingredientes adicionados à despensa com sucesso!",
      pantryIngredients: [
        {
          currentQuantity: 10,
          deletedAt: null,
          expirationDate: null,
          id: 1,
          ingredientId: 1,
          minimumQuantity: null,
          pantryId: 1,
          unitId: 1,
        },
      ],
    },
  );

  testeHelper(
    "Should add quantity and ignore wrong unitId when pantry ingredient already exists",
    [
      {
        ingredientId: 1,
        currentQuantity: 5,
        unitId: 2,
      },
    ] as PantryIngredientCreate[],
    () => token,
    201,
    {
      message: "Ingredientes adicionados à despensa com sucesso!",
      pantryIngredients: [
        {
          currentQuantity: 15,
          deletedAt: null,
          expirationDate: null,
          id: 1,
          ingredientId: 1,
          minimumQuantity: null,
          pantryId: 1,
          unitId: 1,
        },
      ],
    },
  );

  testeHelper(
    "Should throw Forbidden when user does not belong to pantry",
    validData,
    () => token2,
    403,
  );

  testeHelper(
    "Should throw BadRequest when ingredients are null",
    null as unknown as PantryIngredientCreate[],
    () => token,
    400,
    {
      message: "Selecione um ingrediente.",
    },
  );

  test("Should throw Unauthorized without token", async () => {
    const response = await request(app)
      .post(`/pantry/1/ingredients`)
      .send(validData)
      .expect(401);

    assert.ok(response.body.message);
  });
});

async function testeHelper(
  title: string,
  data: PantryIngredientCreate[],
  token: () => string,
  expected: number,
  strict?: object,
  pantryId?: number,
): Promise<void> {
  const p = pantryId ?? 1;
  await test(title, async () => {
    const response = await request(app)
      .post(`/pantry/${p}/ingredients`)
      .set("Authorization", `Bearer ${token()}`)
      .send(data)
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
