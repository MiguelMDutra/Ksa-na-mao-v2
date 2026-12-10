import Forbidden from "@src/core/errors/Forbidden.error";
import { ShoppingListModel } from "@src/core/types/shoppingList/ShoppingList.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListRepository from "../../repository/ShoppingList/ShoppingList.repository";

const pantryUserRepository = new PantryUserRepository();
const shoppingListRepository = new ShoppingListRepository();

class GetShoppingListDetailsById {
  async execute(pantryId: number, userId: number): Promise<ShoppingListModel> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId)))
      throw new Forbidden("Você não pode ver essa lista de compras!");

    const response = await shoppingListRepository.getShoppingListDetailsById(
      pantryId,
      userId,
    );

    return response!;
  }
}

export default GetShoppingListDetailsById;
