import {
  ShoppingListCreate,
  ShoppingListModel,
} from "@src/core/types/shoppingList/ShoppingList.types";
import models from "@src/database/models";

const shoppingListModel = models.shoppingList;
const pantryModel = models.pantry;
const userModel = models.user;
const pantryUserModel = models.pantryUser;

class ShoppingListRepository {
  async getShoppingListDetailsById(
    shoppingListId: number,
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
              attributes: ["userId"],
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
        { model: userModel, as: "user", attributes: ["username", "name"] },
      ],
    });
  }

  async createShoppingList(
    data: ShoppingListCreate,
  ): Promise<ShoppingListModel> {
    return await shoppingListModel.create({ data });
  }
}

export default ShoppingListRepository;
