import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import BadRequest from "@src/core/errors/BadRequest.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import PantryRepository from "../../repository/pantry/Pantry.repository";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";
import AppError from "@src/core/errors/AppError.error";

const pantryHelper = new PantryHelper();
const pantryRepository = new PantryRepository();

class DeletePantry {
  async execute(id: number, userId: number): Promise<MessageOnly> {
    const howMany = await pantryHelper.howMany(userId);

    const creatorId = await pantryHelper.isUserOwner(id, userId);

    if (!creatorId)
      throw new Forbidden("Você só pode apagar os seus estoques.");

    if (howMany === 1)
      throw new BadRequest(
        "Você só pode apagar um estoque se você participa de mais de um.",
      );

    const deleted = await pantryRepository.deletePantry(id);
    if (deleted) return { message: "Estoque apagado com sucesso!" };
    throw new AppError("O servidor nao conseguiu acabar a exclusão");
  }
}

export default DeletePantry;
