import Forbidden from "@src/core/errors/Forbidden.error";
import NotFound from "@src/core/errors/NotFound.error";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import RecipeIngredientHelper from "../../repository/recipeIngredient/RecipeIngredient.HELPER";
const rh = new RecipeHelper();
const rir = new RecipeIngredientRepo();
const rih = new RecipeIngredientHelper();

class CreateRecipeIngredient {
  async execute(
    recipeId: number,
    ingredientId: number,
    userId: number,
  ): Promise<boolean> {
    if (!(await rh.recipeExists(recipeId)))
      throw new NotFound("A receita não existe.");
    if (!(await rih.ingredientInRecipe(ingredientId, recipeId)))
      throw new NotFound("O ingrediente não existe na receita.");

    if (!(await rh.isUserOwner(userId, recipeId)))
      throw new Forbidden("Você não deveria apagar a receita de outra pessoa!");
    if ((await rir.deleteRecipeIngredient(recipeId, ingredientId)) > 0)
      return true;
    return false;
  }
}

export default CreateRecipeIngredient;
