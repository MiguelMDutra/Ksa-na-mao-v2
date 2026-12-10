import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import NotFound from "@src/core/errors/NotFound.error";
import { ShoppingListUpdate } from "@src/core/types/shoppingList/ShoppingList.types";
import { ShoppingListUpdateResponseHTTP } from "@src/core/types/shoppingList/ShoppingList.response";
import ShoppingListRepository from "../../repository/ShoppingList/ShoppingList.repository";
import PantryHelper from "@src/modules/pantry/repository/pantry/Pantry.HELPER";
import UserHelper from "@src/modules/users/repository/User.HELPER";

const shoppingListRepository = new ShoppingListRepository();
const pantryHelper = new PantryHelper();
const userHelper = new UserHelper();

class UpdateShoppingListDetailsById {
  async execute(
    data: ShoppingListUpdate,
    userId: number,
    pantryId: number,
  ): Promise<ShoppingListUpdateResponseHTTP> {
    if (data.userId) {
      if (!(await userHelper.userExists(data.userId)))
        throw new NotFound("Esse usuário não existe.");
    }

    if (!(await pantryHelper.isUserOwner(pantryId, userId)))
      throw new Forbidden("Você não pode editar essa lista de compras!");

    const response = await shoppingListRepository.updateShoppingList(
      data,
      pantryId,
    );

    const updatedShoppingList =
      await shoppingListRepository.getShoppingListDetailsById(pantryId, userId);

    if (response !== 0)
      return {
        message: "Atualização feita com sucesso!",
        shoppingList: updatedShoppingList!,
      };
    throw new BadRequest("Nada foi alterado.");
  }
}

export default UpdateShoppingListDetailsById;
