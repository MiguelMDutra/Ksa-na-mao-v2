import { WhereOptions } from "sequelize";
import { UnitModel } from "@src/core/types/ingredient/unit/Unit.types";
import UnitRepo from "../../repository/units/Unit.repository";

const unitRepository = new UnitRepo();

class GetUnits {
  async execute(where: WhereOptions): Promise<UnitModel[]> {
    return await unitRepository.getUnits(where);
  }
}

export default GetUnits;
