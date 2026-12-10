import BadRequest from "@src/core/errors/BadRequest.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import {
  PantryIngredientCreate,
  PantryIngredientModel,
} from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import { Transaction } from "sequelize";
import models from "@src/database/models";
import PantryIngredientRepository from "../../repository/pantryIngredient/PantryIngredient.repository";
import PantryUserRepository from "../../repository/pantryUser/PantryUser.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";

const pantryIngredientRepository = new PantryIngredientRepository();
const pantryUserRepository = new PantryUserRepository();
const ingredientHelper = new IngredientHelper();
const sequelize = models.sequelize;

class CreatePantryIngredient {
  async execute(
    pantryId: number,
    ingredients: PantryIngredientCreate[],
    userId: number,
    t?: Transaction,
  ): Promise<PantryIngredientModel[]> {
    if (!ingredients || ingredients.length === 0) {
      throw new BadRequest("Selecione um ingrediente.");
    }

    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não está nesse estoque.");
    }

    if (t) {
      return await execute(t);
    }
    return sequelize.transaction(async (t: Transaction) => {
      return await execute(t);
    });

    async function execute(t?: Transaction): Promise<PantryIngredientModel[]> {
      return await Promise.all(
        ingredients.map(async (ingredient) => {
          await ingredientHelper.getAccessibleIngredient(
            ingredient.ingredientId,
            userId,
          );

          const [pantryIngredient, created] =
            await pantryIngredientRepository.createPantryIngredient(
              ingredient,
              pantryId,
              t,
            );

          if (!created) {
            const currentQuantity = ingredient.currentQuantity
              ? ingredient.currentQuantity
              : 0;

            await pantryIngredientRepository.addQuantity(
              pantryIngredient,
              currentQuantity,
              t,
            );
          }

          return pantryIngredient;
        }),
      );
    }
  }
}

export default CreatePantryIngredient;
