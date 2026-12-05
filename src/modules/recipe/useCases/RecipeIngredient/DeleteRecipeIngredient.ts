import Forbidden from "@src/core/errors/Forbidden.error";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
const rh = new RecipeHelper();
const rir = new RecipeIngredientRepo();

class CreateRecipeIngredient {
  async execute(
    recipeId: number,
    ingredientId: number,
    userId: number,
  ): Promise<boolean> {
    if (rh.isUserOwner(userId, recipeId) === null)
      throw new Forbidden("Você não deveria apagar a receita de outra pessoa!");
    if ((await rir.deleteRecipeIngredient(recipeId, ingredientId)) > 0)
      return true;
    return false;
  }
}

export default CreateRecipeIngredient;
