import NotFound from "@src/core/errors/NotFound.error";
import AppError from "@src/core/errors/AppError.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import PreparationRecordsRepository from "../../repository/preparationRecord/PreparationRecords.repository";
import PreparationRecordsHelper from "../../repository/preparationRecord/PreparationRecords.HELPER";

const preparationRecordsRepository = new PreparationRecordsRepository();
const preparationRecordHelper = new PreparationRecordsHelper();

class DeletePreparationRecords {
  async execute(userId: number, recipeId: number): Promise<MessageOnly> {
    if (await preparationRecordHelper.preparationRecordExists(userId, recipeId))
      throw new NotFound("A receita não foi encontrada");

    const response = await preparationRecordsRepository.deletePreparationRecord(
      userId,
      recipeId,
    );

    if (response > 0) return { message: "Receita removida do histórico!" };
    throw new AppError("Ocorreu algum erro na exclusão.");
  }
}

export default DeletePreparationRecords;
