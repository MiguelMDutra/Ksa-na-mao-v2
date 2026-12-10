import { RecipeCreate } from "@src/core/types/recipe/recipe/Recipe.types";
import { RecipeIngredientsCreate } from "@src/core/types/recipe/RecipeIngredient.types";
import type { Express } from "express";
import request from "supertest";

export default async (
  app: Express,
  token: string,
  {
    title,
    description,
    recipeIngredients,
    isPublic,
    category,
  }: {
    title: string;
    description?: string;
    recipeIngredients: RecipeIngredientsCreate[];
    isPublic: boolean;
    category: string;
  },
): Promise<void> => {
  const body = {
    title: title,
    description: description ? description : undefined,
    recipeIngredients: recipeIngredients,
    isPublic: isPublic,
    category: category,
  } as RecipeCreate;

  await request(app)
    .post("/recipes")
    .send(body)
    .set("Authorization", `Bearer ${token}`)
    .expect(201);
};
