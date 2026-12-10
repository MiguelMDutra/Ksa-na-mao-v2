import NotFound from "@src/core/errors/NotFound.error";
import { PreparationRecordGet } from "@src/core/types/recipe/preparationRecords/PreparationRecords.types";
import PreparationRecordsRepository from "../../repository/preparationRecord/PreparationRecords.repository";

const preparationRecordsRepository = new PreparationRecordsRepository();

class GetPreparationRecordsById {
  async execute(
    userId: number,
    recipeId: number,
  ): Promise<PreparationRecordGet> {
    const response =
      await preparationRecordsRepository.getPreparationRecordsById(
        recipeId,
        userId,
      );

    if (response) return response;
    throw new NotFound("Essa receita não foi achada no histórico.");
  }
}

export default GetPreparationRecordsById;
