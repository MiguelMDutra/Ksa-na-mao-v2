import { PantryModel } from "@src/core/types/pantry/pantries/Pantry.types";
import NotFound from "@src/core/errors/NotFound.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import PantryRepository from "../../repository/pantry/Pantry.repository";
import PantryUsersRepository from "../../repository/pantryUser/PantryUser.repository";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";

const pantryHelper = new PantryHelper();
const pantryUsersRepositor = new PantryUsersRepository();
const pantryRepository = new PantryRepository();

class GetPantryInfos {
  async getPantryInfos(pantryId: number, userId: number): Promise<PantryModel> {
    const pantryExists = await pantryHelper.pantryExists(pantryId);

    if (!pantryExists) throw new NotFound("Estoque perdido.");

    const membership = await pantryUsersRepositor.isUserInPantry(
      userId,
      pantryId,
    );

    if (!membership) {
      throw new Forbidden("Você nao quer ver isso...");
    }

    const pantry = await pantryRepository.getPantryInfos(pantryId);

    return pantry!;
  }
}

export default GetPantryInfos;
