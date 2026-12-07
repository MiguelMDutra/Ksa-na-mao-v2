import {
  ListItemCreate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import models from "@src/database/models";
import { Transaction } from "sequelize";

const shoppingListItemModel = models.shoppingListItem;

class ShoppingListItemRepository {
  async createShoppingListItem(
    data: ListItemCreate,
    t?: Transaction,
  ): Promise<[ShoppingListItemModel, boolean]> {
    return await shoppingListItemModel.findOrCreate({
      where: {
        ingredientId: data.ingredientId,
        shoppingListId: data.shoppingListId,
      },
      defaults: {
        shoppingListId: data.shoppingListId,
        ingredientId: data.ingredientId,
        amount: data.amount,
        unitId: data.unitId,
      },
      transaction: t,
    });
  }

  async getAllShoppingListItems(
    pantryId: number,
  ): Promise<ShoppingListItemModel[]> {
    return await shoppingListItemModel.findAll({
      where: {
        pantryId,
      },
    });
  }

  async getShoppingListItem(
    pantryId: number,
    ingredientId: number,
  ): Promise<ShoppingListItemModel | null> {
    return await shoppingListItemModel.findOne({
      where: {
        pantryId,
        ingredientId,
      },
    });
  }
}

export default ShoppingListItemRepository;
