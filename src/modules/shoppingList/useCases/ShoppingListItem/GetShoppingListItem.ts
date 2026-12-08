import Forbidden from "@src/core/errors/Forbidden.error";
import NotFound from "@src/core/errors/NotFound.error";
import { ShoppingListItemModel } from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";

const pantryUserRepository = new PantryUserRepository();
const shoppingListItemRepository = new ShoppingListItemRepository();

class GetShoppingListItem {
  async execute(
    pantryId: number,
    ingredientId: number,
    userId: number,
  ): Promise<ShoppingListItemModel> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId)))
      throw new Forbidden("Você não pode ver essa lista de compras!");

    const response = await shoppingListItemRepository.getShoppingListItem(
      pantryId,
      ingredientId,
    );

    if (response) return response;
    throw new NotFound("O ingrediente não foi encontrado");
  }
}

export default GetShoppingListItem;
