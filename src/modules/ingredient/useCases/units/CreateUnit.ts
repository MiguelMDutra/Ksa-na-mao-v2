import BadRequest from "@src/core/errors/BadRequest.error";
import {
  UnitCreate,
  UnitModel,
} from "@src/core/types/ingredient/unit/Unit.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import UnitRepository from "../../repository/units/Unit.repository";
import {
  MASS_ABBREVIATIONS,
  VOLUME_ABBREVIATIONS,
} from "@src/core/constant/measurement";

const unitRepository = new UnitRepository();

class CreateUnit {
  async execute(data: UnitCreate): Promise<[UnitModel, MessageOnly]> {
    if (!data.name || !data.abbreviation || !data.type) {
      throw new BadRequest("Está faltando um dado obrigatório.");
    }

    if (data.type !== "Mass" && data.type !== "Volume") {
      throw new BadRequest("Tipo errado.");
    }

    if (data.type === "Mass" && !MASS_ABBREVIATIONS.includes(data.abbreviation))
      throw new BadRequest("Essa unidade de medida não parece certa!");

    if (
      data.type === "Volume" &&
      !VOLUME_ABBREVIATIONS.includes(data.abbreviation)
    )
      throw new BadRequest("Essa unidade de medida não parece certa!");

    const [unit, created]: [UnitModel, boolean] =
      await unitRepository.createUnit(data);

    if (!created) throw new BadRequest("Essa unidade de medida já existe!");

    return [unit, { message: "Unidade de medida criada com sucesso!" }];
  }
}

export default CreateUnit;
