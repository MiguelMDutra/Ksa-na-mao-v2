import NotFound from "@src/core/errors/NotFound.error";
import AppError from "@src/core/errors/AppError.error";
import { PreparationRecordsUpdateResponse } from "@src/core/types/recipe/preparationRecords/PreparationRecords.response";
import { PreparationRecordsUpdate } from "@src/core/types/recipe/preparationRecords/PreparationRecords.types";
import PreparationRecordsRepository from "../../repository/preparationRecord/PreparationRecords.repository";
import PreparationRecordsHelper from "../../repository/preparationRecord/PreparationRecords.HELPER";

const preparationRecordsRepository = new PreparationRecordsRepository();
const preparationRecordHelper = new PreparationRecordsHelper();

class DeletePreparationRecords {
  async execute(
    data: PreparationRecordsUpdate,
    userId: number,
    recipeId: number,
  ): Promise<PreparationRecordsUpdateResponse> {
    if (await preparationRecordHelper.preparationRecordExists(userId, recipeId))
      throw new NotFound("A receita não foi encontrada");

    const response = await preparationRecordsRepository.updatePreparationRecord(
      data,
      userId,
      recipeId,
    );

    const updatedRecord =
      await preparationRecordsRepository.getPreparationRecordsById(
        recipeId,
        userId,
      );

    if (response > 0)
      return {
        message: "Histórico atualizado com sucesso!",
        record: updatedRecord!,
      };
    throw new AppError("Ocorreu algum erro na exclusão.");
  }
}

export default DeletePreparationRecords;
