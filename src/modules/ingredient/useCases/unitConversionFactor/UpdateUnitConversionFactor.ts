import BadRequest from "@src/core/errors/BadRequest.error";
import NotFound from "@src/core/errors/NotFound.error";
import {
  UnitConversionFactorGet,
  UnitConversionFactorUpdate,
} from "@src/core/types/ingredient/unitConversionFactor.types";
import UnitConversionFactorRepository from "../../repository/unitConversionFactor/UnitConversionFactor.repository";

const unitConversionFactorRepository = new UnitConversionFactorRepository();

class UpdateUnitConversion {
  async execute(
    data: UnitConversionFactorUpdate,
    identifiers: UnitConversionFactorGet,
  ): Promise<object> {
    if (!data || data.equivalentAmount === null || data.equivalentAmount <= 0) {
      throw new BadRequest("Informe uma quantidade equivalente válida.");
    }

    const existing =
      await unitConversionFactorRepository.getUnitConversion(identifiers);

    if (!existing) throw new NotFound("Conversão de unidade não encontrada.");

    if (existing.equivalentAmount === data.equivalentAmount)
      throw new BadRequest("Você precisa mudar algo para atualizar.");

    const response = await unitConversionFactorRepository.updateUnitConversion(
      data.equivalentAmount,
      identifiers,
    );

    if (response === 0) throw new BadRequest("Nada foi atualizado.");

    return { message: "Conversão de unidade atualizada com sucesso!" };
  }
}

export default UpdateUnitConversion;
