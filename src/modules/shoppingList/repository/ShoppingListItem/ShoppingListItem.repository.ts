import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  ListItemCreate,
  ListItemUpdate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import models from "@src/database/models";
import { Transaction } from "sequelize";

const shoppingListItemModel = models.shoppingListItem;
const ingredientModel = models.ingredient;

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
    offsetLimit: OffsetLimit,
  ): Promise<ShoppingListItemModel[]> {
    return await shoppingListItemModel.findAll({
      where: {
        shoppingListId: pantryId,
      },
      offset: offsetLimit.offset,
      limit: offsetLimit.limit,
      include: [
        {
          model: ingredientModel,
          as: "ingredient",
          attributes: ["name", "type"],
        },
      ],
    });
  }

  async getShoppingListItem(
    pantryId: number,
    ingredientId: number,
    t?: Transaction,
  ): Promise<ShoppingListItemModel | null> {
    return await shoppingListItemModel.findOne({
      where: {
        shoppingListId: pantryId,
        ingredientId,
      },
      include: [
        {
          model: ingredientModel,
          as: "ingredient",
          attributes: ["name", "type"],
        },
      ],
      transaction: t,
    });
  }

  async updateShoppingListItem(
    data: ListItemUpdate,
    pantryId: number,
    t?: Transaction,
  ): Promise<number> {
    const [affectedCount] = await shoppingListItemModel.update(data, {
      where: { shoppingListId: pantryId, ingredientId: data.ingredientId },
      transaction: t,
    });
    return affectedCount;
  }

  async deleteShoppingListItem(
    ingredientId: number,
    pantryId: number,
    t?: Transaction,
  ): Promise<number> {
    return await shoppingListItemModel.destroy({
      where: { shoppingListId: pantryId, ingredientId },
      transaction: t,
    });
  }
}

export default ShoppingListItemRepository;
