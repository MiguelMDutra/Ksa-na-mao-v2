import type { Express } from "express";
import request from "supertest";
import { PantryIngredientCreate } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";

export default async (
  app: Express,
  token: string,
  data: PantryIngredientCreate[],
  pantryId: number,
): Promise<void> => {
  await request(app)
    .post(`/pantry/${pantryId}/ingredients`)
    .send({ ingredients: data })
    .set("Authorization", `Bearer ${token}`)
    .expect(201);
};
