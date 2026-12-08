import Forbidden from "@src/core/errors/Forbidden.error";
import {
  ListItemCreate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import CreateShoppingListItem from "./CreateShoppingListItems";

const pantryUserRepository = new PantryUserRepository();
const createShoppingListItem = new CreateShoppingListItem();

class BuyShoppingListItem {
  async execute(
    data: ListItemCreate[],
    pantryId: number,
    userId: number,
  ): Promise<ShoppingListItemModel[]> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não pode ver essa lista de compras!");
    }

    for (const i of data) {
      i.purchasedAt = new Date();
    }

    return await createShoppingListItem.execute(data, pantryId, userId);
  }
}

export default BuyShoppingListItem;
