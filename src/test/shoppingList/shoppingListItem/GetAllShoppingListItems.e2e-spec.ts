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
let token3: string;

describe("Get all shopping list items", () => {
  before(async () => {
    await clearDatabase();

    token = await createUser(app, { role: "admin" });

    token2 = await createUser(app, {
      username: "migus2",
      email: "email123@gmail.com",
    });

    token3 = await createUser(app, {
      username: "migus3",
      email: "email321@gmail.com",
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
    "Should get shopping list items successfully",
    () => token,
    1,
    200,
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
    "Should return empty array when pantry has no shopping list items",
    () => token3,
    3,
    200,
    [],
  );

  testHelper(
    "Should get shopping list items with limit",
    () => token,
    1,
    200,
    ["Arroz"],
    "1",
  );

  testHelper(
    "Should get shopping list items with pagination",
    () => token,
    1,
    200,
    ["Feijao"],
    "1",
    "2",
  );

  testHelper(
    "Should get all shopping list items",
    () => token,
    1,
    200,
    ["Arroz", "Feijao"],
    "20",
    "1",
  );
});

async function testHelper(
  title: string,
  tokenFunction: () => string,
  pantryIdParam: number,
  expected: number,
  expectednames?: string[],
  limit?: string,
  page?: string,
): Promise<void> {
  await test(title, async () => {
    const token = tokenFunction();

    const response = await request(app)
      .get(
        `/pantries/${pantryIdParam}/shopping-list-items?limit=${limit ?? 20}&page=${page ?? 1}`,
      )
      .set("Authorization", `Bearer ${token}`)
      .expect(expected);

    if (expectednames !== undefined) {
      assert.deepStrictEqual(
        response.body.map(
          (item: { ingredient: { name: string } }) => item.ingredient.name,
        ),
        expectednames,
      );
    }
  });
}
