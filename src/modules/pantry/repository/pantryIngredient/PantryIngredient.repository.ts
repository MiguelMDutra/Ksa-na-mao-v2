import BadRequest from "@src/core/errors/BadRequest.error";
import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  PantryIngredientCreate,
  PantryIngredientModel,
  PantryIngredientUpdate,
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
  ): Promise<PantryIngredientModel[]> {
    const response = await pantryIngredientModel.scope(scope).findAll({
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
    update: PantryIngredientModel,
    ingredient: PantryIngredientUpdate,
    t?: Transaction,
  ): Promise<PantryIngredientModel> {
    const currentQuantity = update.currentQuantity;
    const minimumQuantity = update.minimumQuantity;
    const expirationDate = update.expirationDate;

    update.currentQuantity = ingredient.currentQuantity
      ? ingredient.currentQuantity
      : update.currentQuantity;

    update.minimumQuantity = ingredient.minimumQuantity
      ? ingredient.minimumQuantity
      : update.minimumQuantity;

    update.expirationDate = ingredient.expirationDate
      ? ingredient.expirationDate
      : update.expirationDate;

    if (
      update.currentQuantity !== currentQuantity &&
      update.minimumQuantity !== minimumQuantity &&
      update.expirationDate !== expirationDate
    ) {
      throw new BadRequest("Mude algo para atualizar");
    }
    await update.save({
      transaction: t,
    });

    return update;
  }
}

export default PantryIngredientRepository;
