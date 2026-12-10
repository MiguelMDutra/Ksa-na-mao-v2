import BadRequest from "@src/core/errors/BadRequest.error";
import Conflict from "@src/core/errors/Conflict.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import AppError from "@src/core/errors/AppError.error";
import NotFound from "@src/core/errors/NotFound.error";
import { PantryUpdate } from "@src/core/types/pantry/pantries/Pantry.types";
import { PantryUpdateResponseHTTP } from "@src/core/types/pantry/pantries/Pantry.response";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";
import PantryRepository from "../../repository/pantry/Pantry.repository";

const pantryRepository = new PantryRepository();
const pantryHelper = new PantryHelper();

class UpdatePantry {
  async updateNamePantry(
    data: PantryUpdate,
    pantryId: number,
    userId: number,
  ): Promise<PantryUpdateResponseHTTP> {
    if (data.ownerId) {
      throw new BadRequest("Você não pode atualizar o dono do estoque aqui.");
    }

    if (typeof data.name !== "string" || !data.name.trim()) {
      throw new BadRequest("Você precisa informar um nome válido.");
    }

    const pantryExists = await pantryHelper.pantryExists(pantryId);
    if (!pantryExists) throw new NotFound("Estoque perdido.");

    const isOwner = await pantryHelper.isUserOwner(pantryId, userId);
    if (!isOwner) {
      throw new Forbidden("Você só pode atualizar as suas próprias coisas!");
    }

    const isDuplicated = await pantryHelper.isDuplicated(userId, data.name);
    if (isDuplicated) {
      throw new Conflict("Você já tem um estoque com esse nome.");
    }

    const update = await pantryRepository.updatePantry(data, pantryId);
    const updatedPantry = await pantryRepository.getPantryInfos(pantryId);
    if (update)
      return {
        message: "Estoque atualizado com sucesso!",
        pantry: updatedPantry!,
      };
    else throw new AppError("O servidor não conseguiu acabar a atualização");
  }
}

export default UpdatePantry;
