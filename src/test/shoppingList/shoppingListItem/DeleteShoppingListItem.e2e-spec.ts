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

describe("Delete shopping list items", () => {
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
    "Should delete shopping list items successfully",
    () => token,
    1,
    200,
    [1, 2],
  );

  testHelper(
    "Should throw BadRequest when no item is deleted",
    () => token,
    1,
    400,
    [999],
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
    [1],
  );

  testHelper(
    "Should throw Forbidden when pantry does not exist",
    () => token,
    999,
    403,
    [1],
  );
});

async function testHelper(
  title: string,
  tokenFunction: () => string,
  pantryIdParam: number,
  expected: number,
  ingredientIds?: number[],
): Promise<void> {
  await test(title, async () => {
    const token = tokenFunction();

    const response = await request(app)
      .delete(`/pantries/${pantryIdParam}/shopping-list-items`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ingredientIds })
      .expect(expected);

    if (expected === 200) {
      assert.deepStrictEqual(response.body, {
        message: "Os items foram removidos com sucesso.",
      });
    }
  });
}
