import {
  RecipeIngredientModel,
  RecipeIngredientsCreate,
} from "@src/core/types/recipe/RecipeIngredient.types";
import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import models from "@src/database/models";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
const rh = new RecipeHelper();
const rir = new RecipeIngredientRepo();
const sequelize = models.sequelize;

class CreateRecipeIngredient {
  async execute(
    data: RecipeIngredientsCreate[],
    recipeId: number,
    userId: number,
  ): Promise<void> {
    if (data.length === 0) throw new BadRequest("Não há nada para atualizar!");
    if (rh.isUserOwner(userId, recipeId) === null)
      throw new Forbidden("Você não deveria mudar a receita de outra pessoa!");

    await sequelize.transaction(async (t) => {
      await Promise.all(
        data.map(async (recipeIngredient) => {
          if (recipeIngredient.quantity <= 0) return;
          const [recipeIngredientResponse, created]: [
            RecipeIngredientModel,
            boolean,
          ] = await rir.createRecipeIngredient(recipeIngredient, recipeId, t);

          if (!created) {
            await recipeIngredientResponse.increment({
              quantity: recipeIngredient.quantity,
            });
          }
        }),
      );
    });
  }
}

export default CreateRecipeIngredient;
