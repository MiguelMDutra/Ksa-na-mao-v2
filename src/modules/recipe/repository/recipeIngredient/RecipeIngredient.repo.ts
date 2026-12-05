import {
  RecipeIngredientModel,
  RecipeIngredientsCreate,
  RecipeIngredientsUpdate,
} from "@src/core/types/recipe/RecipeIngredient.types";
import models from "@src/database/models";
import { Transaction } from "sequelize";

const recipeIngredientModel = models.recipeIngredient;

class RecipeIngredientRepo {
  async createRecipeIngredient(
    ingredient: RecipeIngredientsCreate,
    recipeId: number,
    t: Transaction,
  ): Promise<[RecipeIngredientModel, boolean]> {
    const [RecipeIngredient, created] =
      await recipeIngredientModel.findOrCreate({
        where: { recipeId: recipeId, ingredientId: ingredient.ingredientId },
        defaults: {
          recipeId: ingredient.recipeId,
          unitId: ingredient.unitId,
          ingredientId: ingredient.ingredientId,
          quantity: ingredient.quantity,
        },
        transaction: t,
      });

    return [RecipeIngredient, created];
  }

  async updateRecipeIngredient(
    data: RecipeIngredientsUpdate,
    recipeId: number,
    ingredientId: number,
  ): Promise<number> {
    const [affectedCount] = await recipeIngredientModel.update(data, {
      where: { recipeId, ingredientId },
    });
    return affectedCount;
  }
}

export default RecipeIngredientRepo;
