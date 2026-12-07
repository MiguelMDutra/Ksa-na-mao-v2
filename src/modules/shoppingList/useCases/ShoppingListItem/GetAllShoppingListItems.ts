import Forbidden from "@src/core/errors/Forbidden.error";
import { ShoppingListItemModel } from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";

const pantryUserRepository = new PantryUserRepository();
const shoppingListItemRepository = new ShoppingListItemRepository();

class GetAllShoppingListItems {
  async execute(
    pantryId: number,
    userId: number,
  ): Promise<ShoppingListItemModel[]> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId)))
      throw new Forbidden("Você não pode ver essa lista de compras!");

    return shoppingListItemRepository.getAllShoppingListItems(pantryId);
  }
}

export default GetAllShoppingListItems;
