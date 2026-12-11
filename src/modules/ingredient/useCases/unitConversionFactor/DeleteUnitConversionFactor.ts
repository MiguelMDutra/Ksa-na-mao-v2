import NotFound from "@src/core/errors/NotFound.error";
import { UnitConversionFactorGet } from "@src/core/types/ingredient/unitConversionFactor.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import UnitConversionFactorRepository from "../../repository/unitConversionFactor/UnitConversionFactor.repository";

const unitConversionFactorRepository = new UnitConversionFactorRepository();

class DeleteUnitConversion {
  async execute(data: UnitConversionFactorGet): Promise<MessageOnly> {
    const response =
      await unitConversionFactorRepository.deleteUnitConversion(data);

    if (response === 0)
      throw new NotFound("Conversão de unidade não encontrada.");

    return { message: "Conversão de unidade excluída com sucesso!" };
  }
}

export default DeleteUnitConversion;
