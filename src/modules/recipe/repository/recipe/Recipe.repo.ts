import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  RecipeCreate,
  RecipeModel,
  RecipeUpdate,
} from "@src/core/types/recipe/recipe/Recipe.types";
import models from "@src/database/models";
import { Transaction, WhereOptions } from "sequelize";

const recipeModel = models.recipe;

class RecipeRepo {
  async getRecipes(offsetLimit: OffsetLimit): Promise<RecipeModel[]> {
    return await recipeModel.findAll({
      where: { isPublic: true },
      limit: offsetLimit.limit,
      offset: offsetLimit.offset,
    });
  }

  async getRecipesById(recipeId: number): Promise<RecipeModel | null> {
    return await recipeModel.findByPk(recipeId);
  }

  async getAllMyRecipes(
    where: WhereOptions,
    offsetLimit: OffsetLimit,
  ): Promise<RecipeModel[]> {
    return await recipeModel.findAll({
      where,
      limit: offsetLimit.limit,
      offset: offsetLimit.offset,
    });
  }

  async postRecipe(
    data: RecipeCreate,
    userId: number,
    t: Transaction,
  ): Promise<[RecipeModel, boolean]> {
    const [recipe, created] = await recipeModel.findOrCreate({
      where: {
        title: data.title,
        userId,
      },
      defaults: {
        title: data.title,
        description: data.description,
        isPublic: data.isPublic,
        category: data.category,
      },
      transaction: t,
    });
    return [recipe, created];
  }

  async updateRecipe(data: RecipeUpdate, recipeId: number): Promise<number> {
    const [affectedCount] = await recipeModel.update(data, {
      where: { recipeId },
    });

    return affectedCount;
  }

  async deleteRecipe(recipeId: number): Promise<number> {
    const destroyed = await recipeModel.destroy({
      where: { recipeId },
    });

    return destroyed;
  }
}

export default RecipeRepo;
