import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import { RecipeModel } from "@src/core/types/recipe/Recipe.types";
import models from "@src/database/models";

const recipeModel = models.recipe;

class RecipeRepo {
  async getRecipes(offsetLimit: OffsetLimit): Promise<RecipeModel[]> {
    return await recipeModel.findAll({
      where: { isPublic: true },
      limit: offsetLimit.limit,
      offset: offsetLimit.offset,
    });
  }

  async getAllMyRecipes(
    id: number,
    offsetLimit: OffsetLimit,
  ): Promise<RecipeModel[]> {
    return await recipeModel.findAll({
      where: { userId: id },
      limit: offsetLimit.limit,
      offset: offsetLimit.offset,
    });
  }
}

export default RecipeRepo;
