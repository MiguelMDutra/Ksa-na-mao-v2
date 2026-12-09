import request from "supertest";
import test, { before, describe } from "node:test";
import assert from "node:assert";

import app from "@src/app";
import { clearDatabase } from "@src/test/helper/clearDataBase";
import createUser from "@src/test/helper/createUser";
import createIngredient from "../../helper/postIngredient";
import createUnit from "@src/test/helper/createUnit";
import createShoppingListItem from "@src/test/helper/createShoppingListItem";
import { ListItemUpdate } from "@src/core/types/shoppingList/ShoppingListItem.types";

let token: string;
let token2: string;

describe("Update shopping list items", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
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

    await createShoppingListItem(app, token, 1, {});

    await createShoppingListItem(app, token, 1, { ingredientId: 2 });

    await createShoppingListItem(app, token2, 2, { shoppingListId: 2 });
  });

  testHelper(
    "Should update shopping list items successfully",
    () => token,
    1,
    200,
    [
      { ingredientId: 2, amount: 5, unitId: 2 },
      { ingredientId: 1, amount: 3, unitId: 1 },
    ],
  );

  testHelper(
    "Should throw Forbidden when accessing another user's pantry",
    () => token2,
    1,
    403,
  );

  testHelper(
    "Should throw Forbidden when pantry does not exist",
    () => token,
    999,
    403,
  );

  testHelper(
    "Should throw NotFound when ingredient is not in shopping list",
    () => token,
    1,
    404,
    [{ ingredientId: 999, amount: 2, unitId: 1 }],
  );
});

async function testHelper(
  title: string,
  tokenFunction: () => string,
  pantryIdParam: number,
  expected: number,
  expectedInfos?: ListItemUpdate[],
): Promise<void> {
  await test(title, async () => {
    const token = tokenFunction();

    const response = await request(app)
      .put(`/pantries/${pantryIdParam}/shopping-list-items`)
      .set("Authorization", `Bearer ${token}`)
      .send(expectedInfos)
      .expect(expected);

    if (expectedInfos !== undefined && expected === 200) {
      assert.deepStrictEqual(
        response.body.map(
          (item: {
            ingredient: { name: string };
            amount: number;
            unitId: number;
          }) => ({
            ingredientId: item.ingredient.name === "Arroz" ? 1 : 2,
            amount: item.amount,
            unitId: item.unitId,
          }),
        ),
        expectedInfos,
      );
    }
  });
}
