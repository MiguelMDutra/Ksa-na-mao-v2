import Forbidden from "@src/core/errors/Forbidden.error";
import NotFound from "@src/core/errors/NotFound.error";
import {
  ListItemCreate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import UnitRepository from "@src/modules/ingredient/repository/units/Unit.repository";
import models from "@src/database/models";

const pantryUserRepository = new PantryUserRepository();
const ingredientHelper = new IngredientHelper();
const shoppingListItemRepository = new ShoppingListItemRepository();
const unitRepository = new UnitRepository();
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

          if (
            (await unitRepository.getUnits({ unitId: ingredient.unitId }))
              .length === 0
          ) {
            throw new NotFound("Essa unidade não parece existir.");
          }

          const [listItem, created] =
            await shoppingListItemRepository.createShoppingListItem(
              ingredient,
              t,
            );

          if (!created) {
            await listItem.increment(
              { amount: ingredient.amount },
              { transaction: t },
            );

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
