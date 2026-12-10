import {
  ShoppingListCreate,
  ShoppingListModel,
  ShoppingListUpdate,
} from "@src/core/types/shoppingList/ShoppingList.types";
import models from "@src/database/models";
import { Op, Transaction } from "sequelize";

const shoppingListModel = models.shoppingList;
const pantryModel = models.pantry;
const userModel = models.user;
const pantryUserModel = models.pantryUser;

class ShoppingListRepository {
  async getShoppingListDetailsById(
    shoppingListId: number,
    userId: number,
  ): Promise<ShoppingListModel | null> {
    return await shoppingListModel.findByPk(shoppingListId, {
      include: [
        {
          model: pantryModel,
          as: "Pantry",
          attributes: ["name"],
          include: [
            {
              model: pantryUserModel,
              as: "memberships",
              required: false,
              attributes: ["userId"],
              where: {
                userId: {
                  [Op.ne]: userId,
                },
              },
              include: [
                {
                  model: userModel,
                  as: "user",
                  attributes: ["username", "name", "pfp"],
                },
              ],
            },
          ],
        },
        {
          model: userModel,
          as: "user",
          attributes: ["username", "name", "pfp"],
        },
      ],
    });
  }

  async createShoppingList(
    data: ShoppingListCreate,
    t: Transaction,
  ): Promise<ShoppingListModel> {
    return await shoppingListModel.create(
      {
        name: data.name,
        userId: data.userId,
        pantryId: data.pantryId,
      },
      {
        transaction: t,
      },
    );
  }

  async updateShoppingList(
    data: ShoppingListUpdate,
    shoppingListId: number,
  ): Promise<number> {
    const [affectedCount] = await shoppingListModel.update(data, {
      where: { shoppingListId },
    });

    return affectedCount;
  }
}

export default ShoppingListRepository;
