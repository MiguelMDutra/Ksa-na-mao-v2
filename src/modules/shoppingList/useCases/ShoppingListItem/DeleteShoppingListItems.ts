import Forbidden from "@src/core/errors/Forbidden.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import models from "@src/database/models";
import BadRequest from "@src/core/errors/BadRequest.error";

const pantryUserRepository = new PantryUserRepository();
const shoppingListItemRepository = new ShoppingListItemRepository();
const sequelize = models.sequelize;

class DeleteShoppingListItem {
  async execute(
    ingredientIds: number[],
    pantryId: number,
    userId: number,
  ): Promise<MessageOnly> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não pode ver essa lista de compras!");
    }

    const response = sequelize.transaction(async (t) => {
      await Promise.all(
        ingredientIds.map(async (ingredientId) => {
          const response = await shoppingListItemRepository.getShoppingListItem(
            pantryId,
            ingredientId,
          );

          if (response) {
            return shoppingListItemRepository.deleteShoppingListItem(
              response.ingredientId,
              pantryId,
              t,
            );
          }
        }),
      );
    });

    if (response !== undefined)
      return { message: "Os items foram removidos com sucesso." };
    throw new BadRequest("Nada foi excluído. ");
  }
}

export default DeleteShoppingListItem;
