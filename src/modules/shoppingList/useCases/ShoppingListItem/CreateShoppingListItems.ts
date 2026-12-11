import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import {
  ListItemCreate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import UnitRepository from "@src/modules/ingredient/repository/units/Unit.repository";
import NormalizeUnitAndQuantity from "@src/modules/ingredient/useCases/units/NormalizeUnit";
import models from "@src/database/models";

const pantryUserRepository = new PantryUserRepository();
const ingredientHelper = new IngredientHelper();
const shoppingListItemRepository = new ShoppingListItemRepository();
const unitRepository = new UnitRepository();
const normalizeUnitAndQuantity = new NormalizeUnitAndQuantity();
const sequelize = models.sequelize;

class CreateShoppingListItem {
  async execute(
    data: ListItemCreate[],
    pantryId: number,
    userId: number,
  ): Promise<ShoppingListItemModel[]> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não pode ver essa lista de compras!");
    }

    return await sequelize.transaction(async (t) => {
      const items = await Promise.all(
        data.map(async (ingredient) => {
          await ingredientHelper.getAccessibleIngredient(
            ingredient.ingredientId,
            userId,
          );

          if (!(await unitRepository.getUnits({ unitId: ingredient.unitId })))
            throw new BadRequest("Essa unidade não está cadastrada!");

          if (!ingredient.quantity || ingredient.quantity <= 0)
            throw new BadRequest("A quantidade deve ser maior que zero!");

          const [amount, unitId] = await normalizeUnitAndQuantity.execute(
            ingredient.unitId,
            ingredient.ingredientId,
            (ingredient.amount ?? 1) * ingredient.quantity,
          );

          const normalizedIngredient = {
            shoppingListId: ingredient.shoppingListId,
            ingredientId: ingredient.ingredientId,
            amount: amount,
            quantity: ingredient.quantity ?? 1,
            unitId: unitId,
            purchasedAt: ingredient.purchasedAt ?? new Date(),
          };

          const [listItem, created] =
            await shoppingListItemRepository.createShoppingListItem(
              normalizedIngredient,
              t,
            );

          if (!created) {
            await listItem.increment({ amount: amount }, { transaction: t });

            await listItem.reload({ transaction: t });
          }

          return listItem;
        }),
      );

      return items;
    });
  }
}

export default CreateShoppingListItem;
