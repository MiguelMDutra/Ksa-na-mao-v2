import BadRequest from "@src/core/errors/BadRequest.error";
import Conflict from "@src/core/errors/Conflict.error";
import { PantryCreate } from "@src/core/types/pantry/Pantry.types";
import { Transaction } from "sequelize";
import PantryRepository from "../../repository/pantry/Pantry.repository";
import PantryUsersRepository from "../../repository/pantryUser/PantryUser.repository";
import PantryUserHelper from "../../repository/pantryUser/PantryUser.HELPER";
import ShoppingListRepository from "@src/modules/shoppingList/repository/ShoppingList/ShoppingList.repository";
import models from "@src/database/models";

const sequelize = models.sequelize;
const pantryRepository = new PantryRepository();
const pantryUsersRepository = new PantryUsersRepository();
const pantryUserHelper = new PantryUserHelper();
const shoppingListRepository = new ShoppingListRepository();

class CreatePantry {
  async execute(data: PantryCreate, t?: Transaction): Promise<boolean> {
    if (!data.name || !data.name.trim()) {
      throw new BadRequest("O estoque precisa de um nome");
    }

    const howMany = await pantryUserHelper.countPantryUser(data.ownerId);

    if (howMany === 10)
      throw new BadRequest(
        "Você pode estar no máximo em 10 estoques simultâneamente.",
      );

    const createTransaction = async (
      transaction: Transaction,
    ): Promise<boolean> => {
      const { created, pantryId } = await pantryRepository.createPantry(
        data,
        transaction,
      );

      if (!created) {
        throw new Conflict("Já existe um estoque com esse nome.");
      }

      await pantryUsersRepository.createPantryUser(
        { userId: data.ownerId, pantryId: pantryId },
        transaction,
      );

      const dataShoppingList = {
        name: data.name,
        userId: data.ownerId,
        pantryId: pantryId,
      };

      await shoppingListRepository.createShoppingList(
        dataShoppingList,
        transaction,
      );

      return created;
    };

    if (t) {
      return await createTransaction(t);
    }

    return sequelize.transaction(createTransaction);
  }
}

export default CreatePantry;
