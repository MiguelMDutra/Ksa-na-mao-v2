import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import { ShoppingListUpdate } from "@src/core/types/shoppingList/ShoppingList.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import ShoppingListRepository from "../../repository/ShoppingList/ShoppingList.repository";
import PantryHelper from "@src/modules/pantry/repository/pantry/Pantry.HELPER";

const shoppingListRepository = new ShoppingListRepository();
const pantryHelper = new PantryHelper();

class UpdateShoppingListDetailsById {
  async execute(
    data: ShoppingListUpdate,
    userId: number,
    pantryId: number,
    shoppingListId: number,
  ): Promise<MessageOnly> {
    if (!(await pantryHelper.isUserOwner(pantryId, userId)))
      throw new Forbidden("Você não pode editar essa lista de compras!");

    const response = await shoppingListRepository.updateShoppingList(
      data,
      shoppingListId,
    );

    if (response !== 0) return { message: "Atualização feita com sucesso!" };
    throw new BadRequest("Nada foi alterado.");
  }
}

export default UpdateShoppingListDetailsById;
