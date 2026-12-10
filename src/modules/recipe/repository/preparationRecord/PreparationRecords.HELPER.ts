import models from "@src/database/models";

const preparationRecordsModel = models.preparationRecords;

class PreparationRecordsHelper {
  async preparationRecordExists(
    userId: number,
    recipeId: number,
  ): Promise<boolean> {
    return (
      (await preparationRecordsModel.findOne({
        where: { userId, recipeId },
      })) !== null
    );
  }
}

export default PreparationRecordsHelper;
