import {
  RecipeIngredientModel,
  RecipeIngredientsCreate,
  RecipeIngredientsGet,
} from "@src/core/types/recipe/RecipeIngredient.types";
import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import models from "@src/database/models";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import UnitRepo from "@src/modules/ingredient/repository/units/Unit.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import NormalizeUnit from "@src/modules/ingredient/useCases/units/NormalizeUnit";
import { Transaction } from "sequelize";

const recipeHelper = new RecipeHelper();
const recipeIngredientRepo = new RecipeIngredientRepo();
const unitRepo = new UnitRepo();
const normalizeUnit = new NormalizeUnit();
const ingredientHelper = new IngredientHelper();
const sequelize = models.sequelize;

class CreateRecipeIngredient {
  async execute(
    data: RecipeIngredientsCreate[],
    recipeId: number,
    userId: number,
    t?: Transaction,
  ): Promise<RecipeIngredientsGet[]> {
    if (data.length === 0) throw new BadRequest("Não há nada para atualizar!");
    if (!(await recipeHelper.isUserOwner(userId, recipeId, t)))
      throw new Forbidden("Você não deveria mudar a receita de outra pessoa!");

    if (t) {
      await create(t);
      return await recipeIngredientRepo.getRecipeIngredients(
        recipeId,
        undefined,
        t,
      );
    } else
      return await sequelize.transaction(async (t) => {
        await create(t);
        return await recipeIngredientRepo.getRecipeIngredients(
          recipeId,
          undefined,
          t,
        );
      });

    async function create(t2: Transaction): Promise<void> {
      await Promise.all(
        data.map(async (recipeIngredient) => {
          await ingredientHelper.getAccessibleIngredient(
            recipeIngredient.ingredientId,
            userId,
          );

          if (!(await unitRepo.getUnits({ unitId: recipeIngredient.unitId })))
            throw new BadRequest("Essa unidade não está cadastrada!");

          if (recipeIngredient.quantity <= 0) return;

          const [quantity, unitId] = await normalizeUnit.execute(
            recipeIngredient.unitId,
            recipeIngredient.ingredientId,
            recipeIngredient.quantity,
          );

          const normalizedIngredient = {
            ...recipeIngredient,
            quantity,
            unitId,
          };

          const [recipeIngredientResponse, created]: [
            RecipeIngredientModel,
            boolean,
          ] = await recipeIngredientRepo.createRecipeIngredient(
            normalizedIngredient,
            recipeId,
            t2,
          );

          if (!created)
            await recipeIngredientResponse.increment(
              { quantity: normalizedIngredient.quantity },
              { transaction: t2 },
            );
        }),
      );
    }
  }
}

export default CreateRecipeIngredient;
