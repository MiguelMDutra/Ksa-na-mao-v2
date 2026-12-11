import { UnitModel } from "@src/core/types/ingredient/unit/Unit.types";
import models from "@src/database/models";

const unitModel = models.unit;

class UnitHelper {
  async getUnitById(unitId: number): Promise<UnitModel | null> {
    return await unitModel.findByPk(unitId);
  }
}
export default UnitHelper;
