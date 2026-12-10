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

describe("Get shopping list item", () => {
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
    "Should get shopping list item successfully",
    () => token,
    1,
    1,
    200,
    "Arroz",
  );

  testHelper(
    "Should get another shopping list item successfully",
    () => token,
    1,
    2,
    200,
    "Feijao",
  );

  testHelper(
    "Should throw Forbidden when accessing another user's pantry",
    () => token2,
    1,
    1,
    403,
  );

  testHelper(
    "Should throw Forbidden when pantry does not exist",
    () => token,
    999,
    1,
    403,
  );

  testHelper(
    "Should throw NotFound when ingredient is not in shopping list",
    () => token,
    1,
    999,
    404,
  );
});

async function testHelper(
  title: string,
  tokenFunction: () => string,
  pantryIdParam: number,
  ingredientIdParam: number,
  expected: number,
  expectedName?: string,
): Promise<void> {
  await test(title, async () => {
    const token = tokenFunction();

    const response = await request(app)
      .get(
        `/pantries/${pantryIdParam}/shopping-list-items/${ingredientIdParam}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .expect(expected);

    if (expectedName !== undefined) {
      assert.strictEqual(response.body.ingredient.name, expectedName);
    }
  });
}
