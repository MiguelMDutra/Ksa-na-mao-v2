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
import NormalizeUnitAndQuantity from "@src/modules/ingredient/useCases/units/NormalizeUnit";

const pantryIngredientRepository = new PantryIngredientRepository();
const pantryUserRepository = new PantryUserRepository();
const normalizeUnitAndQuantity = new NormalizeUnitAndQuantity();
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
          if (!ingredient.ingredientId || !ingredient.unitId)
            throw new BadRequest(
              "Os seguintes dados precisam ser selecionados: ",
              [
                ingredient.ingredientId ? null : "Ingrediente; ",
                ingredient.unitId ? "" : "Unidade de medida; ",
              ],
            );

          const ingredientResponse =
            await pantryIngredientRepository.getPantryIngredientById(
              pantryId,
              ingredient.ingredientId,
            );

          if (!ingredientResponse && !ingredient.currentQuantity)
            throw new BadRequest(
              "Você precisa mandar a quantidade que tem de algum item",
            );

          const [quantity, unitId] = await normalizeUnitAndQuantity.execute(
            ingredient.unitId,
            ingredient.ingredientId,
            ingredient.currentQuantity ?? ingredientResponse!.currentQuantity,
            userId,
          );

          const normalizedIngredient = {
            ...ingredient,
            quantity,
            unitId,
          };

          const [pantryIngredient, created] =
            await pantryIngredientRepository.createPantryIngredient(
              normalizedIngredient,
              pantryId,
              t,
            );

          if (!created) {
            await pantryIngredientRepository.addQuantity(
              pantryIngredient,
              quantity,
              t,
            );

            await pantryIngredient.reload({ transaction: t });
          }

          return pantryIngredient;
        }),
      );
    }
  }
}

export default CreatePantryIngredient;
