import Forbidden from "@src/core/errors/Forbidden.error";
import { ShoppingListModel } from "@src/core/types/shoppingList/ShoppingList.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListRepository from "../../repository/ShoppingList/ShoppingList.repository";
import BadRequest from "@src/core/errors/BadRequest.error";

const pantryUserRepository = new PantryUserRepository();
const shoppingListRepository = new ShoppingListRepository();

class GetShoppingListDetailsById {
  async execute(
    ShoppingListId: number,
    pantryId: number,
    userId: number,
  ): Promise<ShoppingListModel> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId)))
      throw new Forbidden("Você não pode ver essa lista de compras!");

    const response = await shoppingListRepository.getShoppingListDetailsById(
      ShoppingListId,
      userId,
    );

    if (response !== null) return response;
    throw new BadRequest("Essa lista de compras não existe!");
  }
}

export default GetShoppingListDetailsById;
