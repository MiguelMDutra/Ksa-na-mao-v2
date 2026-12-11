import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  RecipeIngredientModel,
  RecipeIngredientsCreate,
  RecipeIngredientsGet,
  RecipeIngredientsUpdate,
} from "@src/core/types/recipe/RecipeIngredient.types";
import models from "@src/database/models";
import { Transaction } from "sequelize";

const recipeIngredientModel = models.recipeIngredient;
const unitModel = models.unit;
const ingredientModel = models.ingredient;

class RecipeIngredientRepo {
  async getRecipeIngredients(
    recipeId: number,
    offsetLimit?: OffsetLimit,
    t?: Transaction,
  ): Promise<RecipeIngredientsGet[]> {
    const response = await recipeIngredientModel.findAll({
      where: { recipeId },
      transaction: t,
      offset: offsetLimit?.offset,
      limit: offsetLimit?.limit,
      attributes: {
        exclude: ["recipeIngredientId", "createdAt", "updatedAt", "deletedAt"],
      },
      include: [
        {
          model: unitModel,
          as: "unitDetails",
          attributes: ["abbreviation"],
        },
        {
          model: ingredientModel,
          as: "ingredient",
          attributes: ["name"],
        },
      ],
    });

    return response.map((item) => {
      const data = item.toJSON();

      return {
        recipeId: data.recipeId,
        unitId: data.unitId,
        ingredientId: data.ingredientId,
        quantity: data.quantity,
        abbreviation: data.unitDetails.abbreviation,
        name: data.ingredient.name,
      };
    });
  }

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

  async deleteRecipeIngredient(
    recipeId: number,
    ingredientId: number,
  ): Promise<number> {
    return await recipeIngredientModel.destroy({
      where: { recipeId, ingredientId },
    });
  }
}

export default RecipeIngredientRepo;
