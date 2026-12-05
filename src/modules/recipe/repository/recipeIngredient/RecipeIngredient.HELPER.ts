import { RecipeIngredientModel } from "@src/core/types/recipe/RecipeIngredient.types";
import models from "@src/database/models";
const recipeIngredientModel = models.recipeIngredient;

class RecipeIngredientHelper {
  async ingredientInRecipe(
    ingredientId: number,
    recipeId: number,
  ): Promise<RecipeIngredientModel | null> {
    const recipeIngredient = await recipeIngredientModel.findOne({
      where: { recipeId, ingredientId },
    });
    return recipeIngredient;
  }
}

export default RecipeIngredientHelper;
