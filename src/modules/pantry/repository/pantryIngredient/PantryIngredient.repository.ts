import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  PantryIngredientCreate,
  PantryIngredientModel,
  PantryIngredientUpdateWithoutUnitId,
} from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import models from "@src/database/models";
import { Transaction, WhereOptions } from "sequelize";
const pantryIngredientModel = models.pantryIngredient;
const ingredientModel = models.ingredient;

class PantryIngredientRepository {
  async getPantryIngredients(
    { offset, limit }: OffsetLimit,
    where: WhereOptions,
  ): Promise<PantryIngredientModel[]> {
    const response = await pantryIngredientModel.findAll({
      where: where,
      offset,
      limit,
      include: [
        {
          model: ingredientModel,
          as: "ingredient",
          attributes: ["name", "type"],
        },
      ],
    });
    return response;
  }

  async getPantryIngredientById(
    pantryId: number,
    ingredientId: number,
    scope?: string,
  ): Promise<PantryIngredientModel | null> {
    const response = await pantryIngredientModel.scope(scope).findOne({
      where: { pantryId, ingredientId },
    });
    return response;
  }

  async createPantryIngredient(
    ingredient: PantryIngredientCreate,
    pantryId: number,
    transaction?: Transaction,
  ): Promise<[PantryIngredientModel, boolean]> {
    const [pantryIngredient, created] =
      await pantryIngredientModel.findOrCreate({
        where: {
          ingredientId: ingredient.ingredientId,
          pantryId: pantryId,
        },
        defaults: {
          ingredientId: ingredient.ingredientId,
          pantryId: pantryId,
          unitId: ingredient.unitId,
          currentQuantity: ingredient.currentQuantity,
          minimumQuantity: ingredient.minimumQuantity,
          expirationDate: ingredient.expirationDate
            ? new Date(ingredient.expirationDate)
            : null,
        },
        transaction,
      });

    return [pantryIngredient, created];
  }

  async addQuantity(
    pantryIngredient: PantryIngredientModel,
    quantity: number,
    transaction?: Transaction,
  ): Promise<void> {
    pantryIngredient.currentQuantity += quantity;

    await pantryIngredient.save({ transaction });
  }

  async update(
    ingredient: PantryIngredientUpdateWithoutUnitId,
    pantryId: number,
    t?: Transaction,
  ): Promise<number> {
    const [affectedRow] = await pantryIngredientModel.update(ingredient, {
      where: { ingredientId: ingredient.ingredientId, pantryId },
      transaction: t,
    });

    return affectedRow;
  }
}

export default PantryIngredientRepository;
