import {
  RecipeIngredientModel,
  RecipeIngredientsCreate,
} from "@src/core/types/recipe/RecipeIngredient.types";
import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import models from "@src/database/models";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import UnitRepo from "@src/modules/ingredient/repository/units/Unit.repository";
import { Transaction } from "sequelize";
const recipeHelper = new RecipeHelper();
const recipeIngredientRepo = new RecipeIngredientRepo();
const unitRepo = new UnitRepo();
const sequelize = models.sequelize;

class CreateRecipeIngredient {
  async execute(
    data: RecipeIngredientsCreate[],
    recipeId: number,
    userId: number,
    t?: Transaction,
  ): Promise<void> {
    if (data.length === 0) throw new BadRequest("Não há nada para atualizar!");
    if (!(await recipeHelper.isUserOwner(userId, recipeId, t)))
      throw new Forbidden("Você não deveria mudar a receita de outra pessoa!");

    if (t) {
      await create(t);
    } else
      await sequelize.transaction(async (t) => {
        await create(t);
      });

    async function create(t2: Transaction): Promise<void> {
      await Promise.all(
        data.map(async (recipeIngredient) => {
          if (!(await unitRepo.getUnits({ unitId: recipeIngredient.unitId })))
            throw new BadRequest("Essa unidade não está cadastrada!");
          if (recipeIngredient.quantity <= 0) return;
          const [recipeIngredientResponse, created]: [
            RecipeIngredientModel,
            boolean,
          ] = await recipeIngredientRepo.createRecipeIngredient(
            recipeIngredient,
            recipeId,
            t2,
          );

          if (!created) {
            await recipeIngredientResponse.increment({
              quantity: recipeIngredient.quantity,
            });
          }
        }),
      );
    }
  }
}

export default CreateRecipeIngredient;
