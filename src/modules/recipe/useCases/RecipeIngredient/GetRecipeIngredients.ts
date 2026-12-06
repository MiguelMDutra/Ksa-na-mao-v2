import NotFound from "@src/core/errors/NotFound.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import { RecipeIngredientsGet } from "@src/core/types/recipe/RecipeIngredient.types";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";

const recipeIngredientRepo = new RecipeIngredientRepo();
const recipeHelper = new RecipeHelper();

class GetRecipeIngredients {
  async execute(
    recipeId: number,
    userId: number,
    offsetLimit: OffsetLimit,
  ): Promise<RecipeIngredientsGet[]> {
    if (!(await recipeHelper.isRecipeAccessible(recipeId, userId)))
      throw new Forbidden("Você não tem acesso a essa receita.");
    const response = await recipeIngredientRepo.getRecipeIngredients(
      recipeId,
      offsetLimit,
    );
    if (response.length > 0) return response;
    throw new NotFound("Essa receita parece não existir!");
  }
}

export default GetRecipeIngredients;
