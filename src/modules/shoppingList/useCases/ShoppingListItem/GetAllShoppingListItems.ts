import Forbidden from "@src/core/errors/Forbidden.error";
import { ShoppingListItemModel } from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";

const pantryUserRepository = new PantryUserRepository();
const shoppingListItemRepository = new ShoppingListItemRepository();

class GetAllShoppingListItems {
  async execute(
    pantryId: number,
    userId: number,
    offsetLimit: OffsetLimit,
  ): Promise<ShoppingListItemModel[]> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId)))
      throw new Forbidden("Você não pode ver essa lista de compras!");

    return shoppingListItemRepository.getAllShoppingListItems(
      pantryId,
      offsetLimit,
    );
  }
}

export default GetAllShoppingListItems;
