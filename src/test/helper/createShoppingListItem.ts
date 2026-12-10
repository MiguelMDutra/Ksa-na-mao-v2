import type { Express } from "express";
import request from "supertest";

export default async (
  app: Express,
  token: string,
  pantryIdParam: number,
  {
    shoppingListId,
    ingredientId,
    amount,
    unitId,
  }: {
    shoppingListId?: number;
    ingredientId?: number;
    amount?: number;
    unitId?: number;
  },
): Promise<void> => {
  const body = [
    {
      shoppingListId: shoppingListId ?? 1,
      ingredientId: ingredientId ?? 1,
      amount: amount ?? 1,
      unitId: unitId ?? 1,
    },
  ];

  await request(app)
    .post(`/pantries/${pantryIdParam}/shopping-list-items`)
    .send(body)
    .set("Authorization", `Bearer ${token}`)
    .expect(201);
};
