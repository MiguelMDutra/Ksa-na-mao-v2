import {
  PantryIngredientModel,
  PantryIngredientUpdate,
} from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import { Transaction } from "sequelize";
import models from "@src/database/models";
import PantryIngredientHelper from "../../repository/pantryIngredient/PantryIngredient.HELPER";
import PantryIngredientRepository from "../../repository/pantryIngredient/PantryIngredient.repository";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";
import AppError from "@src/core/errors/AppError.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import { PantryIngredientUpdateAndGetResponse } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.response";

const pantryHelper = new PantryHelper();
const pantryIngredientRepository = new PantryIngredientRepository();
const pantryIngredientHelper = new PantryIngredientHelper();
const ingredientHelper = new IngredientHelper();
const sequelize = models.sequelize;

class UpdatePantryIngredient {
  async execute(
    data: PantryIngredientUpdate[],
    pantryId: number,
    userId: number,
  ): Promise<(PantryIngredientUpdateAndGetResponse | null)[]> {
    if (!(await pantryHelper.isUserOwner(pantryId, userId))) {
      throw new Forbidden();
    }
    if (!data || data.length === 0) {
      throw new BadRequest("Envie algo para atualizar!");
    }
    return await sequelize.transaction(async (t: Transaction) => {
      return await Promise.all(
        data.map(async (ingredient: PantryIngredientUpdate) => {
          await ingredientHelper.getAccessibleIngredient(
            ingredient.ingredientId,
            userId,
          );

          const foundIngredient =
            await pantryIngredientHelper.findOneIngredient(
              ingredient.ingredientId,
              pantryId,
              t,
            );

          if (!foundIngredient) {
            const [pantryIngredient, created]: [
              PantryIngredientModel,
              boolean,
            ] = await pantryIngredientRepository.createPantryIngredient(
              {
                ingredientId: ingredient.ingredientId,
                minimumQuantity: ingredient.minimumQuantity,
                currentQuantity: ingredient.currentQuantity,
                expirationDate: ingredient.expirationDate,
              },
              pantryId,
              t,
            );
            if (!created)
              throw new AppError(
                "Houve um erro no servidor... tente novamente!",
              );
            return pantryIngredient.toJSON() as PantryIngredientUpdateAndGetResponse;
          }

          await pantryIngredientRepository.update(
            foundIngredient,
            ingredient,
            t,
          );

          const updatedIngredient =
            await pantryIngredientHelper.findOneIngredient(
              ingredient.ingredientId,
              pantryId,
            );

          if (updatedIngredient)
            return updatedIngredient.toJSON() as PantryIngredientUpdateAndGetResponse;
          throw new AppError("Erro no servidor");
        }),
      );
    });
  }
}

export default UpdatePantryIngredient;
