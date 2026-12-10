import { PreparationRecordsModel } from "../preparationRecords/PreparationRecords.types";

export interface MakeARecipeResponse {
  message: string;
  preparationRecord: PreparationRecordsModel;
}
