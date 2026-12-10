import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import { PreparationRecordGet } from "@src/core/types/recipe/preparationRecords/PreparationRecords.types";
import PreparationRecordsRepository from "../../repository/preparationRecord/PreparationRecords.repository";
import { WhereOptions } from "sequelize";

const preparationRecordsRepository = new PreparationRecordsRepository();

class GetPreparationRecords {
  async execute(
    offsetLimit: OffsetLimit,
    where: WhereOptions,
  ): Promise<PreparationRecordGet[]> {
    return await preparationRecordsRepository.getPreparationRecords(
      offsetLimit,
      where,
    );
  }
}

export default GetPreparationRecords;
