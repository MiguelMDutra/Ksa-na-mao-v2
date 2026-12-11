import AppError from "@src/core/errors/AppError.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import {
  PantryIngredientModel,
  PantryIngredientUpdate,
} from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import { PantryIngredientUpdateAndGetResponse } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.response";
import { Transaction } from "sequelize";
import models from "@src/database/models";
import PantryIngredientHelper from "../../repository/pantryIngredient/PantryIngredient.HELPER";
import PantryIngredientRepository from "../../repository/pantryIngredient/PantryIngredient.repository";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";
import NormalizeUnitAndQuantity from "@src/modules/ingredient/useCases/units/NormalizeUnit";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import UnitRepository from "@src/modules/ingredient/repository/units/Unit.repository";

const pantryHelper = new PantryHelper();
const pantryIngredientRepository = new PantryIngredientRepository();
const pantryIngredientHelper = new PantryIngredientHelper();
const normalizeUnitAndQuantity = new NormalizeUnitAndQuantity();
const ingredientHelper = new IngredientHelper();
const unitRepository = new UnitRepository();
const sequelize = models.sequelize;

// TA MUITO DESORGANIZADO MAS TA PRONTO E EU NAO AGUENTO MAIS!!!!!!!!!!!!!!!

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
          if (ingredient.currentQuantity && !ingredient.unitId)
            throw new BadRequest(
              "Envie uma unidade de medida junto com a quantidade!",
            );

          if (ingredient.minimumQuantity && !ingredient.unitId)
            throw new BadRequest(
              "Envie uma unidade de medida junto com a quantidade mínima!",
            );

          let normalizedQuantity = -1;
          let normalizedMinimumQuantity = -1;

          if (ingredient.currentQuantity) {
            [normalizedQuantity] = await normalizeUnitAndQuantity.execute(
              ingredient.unitId!,
              ingredient.ingredientId,
              ingredient.currentQuantity,
              userId,
            );
          }
          if (ingredient.minimumQuantity) {
            [normalizedMinimumQuantity] =
              await normalizeUnitAndQuantity.execute(
                ingredient.unitId!,
                ingredient.ingredientId,
                ingredient.minimumQuantity,
                userId,
              );
          }

          const normalizedIngredient = {
            expirationDate: ingredient.expirationDate,
            ingredientId: ingredient.ingredientId,
            ...(normalizedQuantity !== -1 && {
              currentQuantity: normalizedQuantity,
            }),
            ...(normalizedMinimumQuantity !== -1 && {
              minimumQuantity: normalizedMinimumQuantity,
            }),
          };

          const foundIngredient =
            await pantryIngredientHelper.findOneIngredient(
              ingredient.ingredientId,
              pantryId,
              t,
            );

          if (!foundIngredient) {
            const acessibleIngredient =
              await ingredientHelper.getAccessibleIngredient(
                ingredient.ingredientId,
                userId,
              );

            const abbreviation =
              acessibleIngredient.type === "Mass" ? "g" : "ml";

            const units = await unitRepository.getUnits({ abbreviation });

            const unit = units[0].unitId;

            const [pantryIngredient, created]: [
              PantryIngredientModel,
              boolean,
            ] = await pantryIngredientRepository.createPantryIngredient(
              { ...normalizedIngredient, unitId: unit },
              pantryId,
              t,
            );
            if (!created)
              throw new AppError(
                "Houve um erro no servidor... tente novamente!",
              );
            return pantryIngredient.toJSON() as PantryIngredientUpdateAndGetResponse;
          }

          const currentQuantity = foundIngredient.currentQuantity;
          const minimumQuantity = foundIngredient.minimumQuantity;
          const expirationDate = foundIngredient.expirationDate;

          foundIngredient.currentQuantity =
            normalizedQuantity !== undefined
              ? normalizedQuantity
              : foundIngredient.currentQuantity;

          foundIngredient.minimumQuantity =
            normalizedMinimumQuantity !== undefined
              ? normalizedMinimumQuantity
              : foundIngredient.minimumQuantity;

          foundIngredient.expirationDate = ingredient.expirationDate
            ? ingredient.expirationDate
            : foundIngredient.expirationDate;

          if (
            foundIngredient.currentQuantity === currentQuantity &&
            foundIngredient.minimumQuantity === minimumQuantity &&
            foundIngredient.expirationDate === expirationDate
          ) {
            throw new BadRequest("Mude algo para atualizar");
          }

          const affectedRow = await pantryIngredientRepository.update(
            normalizedIngredient,
            pantryId,
            t,
          );

          if (affectedRow > 0) {
            const updatedIngredient =
              await pantryIngredientHelper.findOneIngredient(
                ingredient.ingredientId,
                pantryId,
                t,
              );

            return updatedIngredient!.toJSON() as PantryIngredientUpdateAndGetResponse;
          }
          throw new AppError("Erro no servidor");
        }),
      );
    });
  }
}

export default UpdatePantryIngredient;
