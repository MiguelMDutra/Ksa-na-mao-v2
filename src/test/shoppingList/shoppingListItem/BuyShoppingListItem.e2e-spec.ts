import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";
import createShoppingListItem from "@src/test/helper/createShoppingListItem";

let token: string;
let token2: string;

describe("Buy shopping list items", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });

    await createUnit(app, token, {
      name: "grama",
      abbreviation: "g",
      type: "Mass",
    });

    await createUnit(app, token, {
      name: "quilo",
      abbreviation: "kg",
      type: "Mass",
    });

    await createIngredient(
      app,
      { userId: 1, name: "Arroz", type: "Mass", isPublic: true },
      token,
    );

    await createIngredient(
      app,
      { userId: 1, name: "Feijao", type: "Mass", isPublic: true },
      token,
    );

    await createIngredient(
      app,
      { userId: 1, name: "Macarrao", type: "Mass", isPublic: true },
      token,
    );

    await createShoppingListItem(app, token, 1, {});
    await createShoppingListItem(app, token, 1, { ingredientId: 2 });
    await createShoppingListItem(app, token, 1, { ingredientId: 3 });

    await createShoppingListItem(app, token2, 2, {
      shoppingListId: 2,
    });
  });

  testHelper(
    "Should buy shopping list items and normalize quantities to grams",
    () => token,
    1,
    200,
    [
      {
        shoppingListId: 1,
        ingredientId: 1,
        amount: 2,
        quantity: 3,
        unitId: 2,
        minimumQuantity: 1,
      },
      {
        shoppingListId: 1,
        ingredientId: 2,
        amount: 1,
        quantity: 2,
        unitId: 2,
        minimumQuantity: 1,
      },
    ],
    [
      {
        currentQuantity: 6000,
        deletedAt: null,
        expirationDate: null,
        id: 1,
        ingredientId: 1,
        minimumQuantity: 1,
        pantryId: 1,
      },
      {
        currentQuantity: 2000,
        deletedAt: null,
        expirationDate: null,
        id: 2,
        ingredientId: 2,
        minimumQuantity: 1,
        pantryId: 1,
      },
    ],
  );

  testHelper(
    "Should throw NotFound when ingredient is not in shopping list",
    () => token,
    1,
    404,
    [
      {
        shoppingListId: 1,
        ingredientId: 999,
        amount: 1,
        quantity: 1,
        unitId: 1,
      },
    ],
  );

  testHelper(
    "Should throw BadRequest when ingredient list is empty",
    () => token,
    1,
    400,
    [],
  );

  testHelper(
    "Should throw Forbidden when accessing another user's pantry",
    () => token2,
    1,
    403,
    [
      {
        shoppingListId: 1,
        ingredientId: 1,
        amount: 1,
        quantity: 1,
        unitId: 1,
      },
    ],
  );

  testHelper(
    "Should throw Forbidden when pantry does not exist",
    () => token,
    999,
    403,
    [
      {
        shoppingListId: 1,
        ingredientId: 1,
        amount: 1,
        quantity: 1,
        unitId: 1,
      },
    ],
  );

  testHelper(
    "Should buy shopping list items successfully",
    () => token,
    1,
    200,
    [
      {
        shoppingListId: 1,
        ingredientId: 1,
        amount: 2,
        quantity: 3,
        unitId: 1,
        minimumQuantity: 1,
      },
      {
        shoppingListId: 1,
        ingredientId: 2,
        amount: 1,
        quantity: 2,
        unitId: 1,
        minimumQuantity: 1,
      },
    ],
  );
});

async function testHelper(
  title: string,
  tokenFunction: () => string,
  pantryIdParam: number,
  expected: number,
  data: {
    shoppingListId: number;
    ingredientId: number;
    amount: number;
    quantity: number;
    unitId: number;
    minimumQuantity?: number;
    expirationDate?: Date;
  }[],
  strict?: object,
): Promise<void> {
  await test(title, async () => {
    const token = tokenFunction();

    const response = await request(app)
      .post(`/pantries/${pantryIdParam}/shopping-list-items/buy`)
      .set("Authorization", `Bearer ${token}`)
      .send({ data })
      .expect(expected);

    if (strict !== undefined) {
      assert.partialDeepStrictEqual(response.body, strict);
    }
  });
}
