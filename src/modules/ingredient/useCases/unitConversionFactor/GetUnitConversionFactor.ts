import NotFound from "@src/core/errors/NotFound.error";
import {
  UnitConversionFactorGet,
  UnitConversionFactorModel,
} from "@src/core/types/ingredient/unitConversionFactor.types";
import UnitConversionFactorRepository from "../../repository/unitConversionFactor/UnitConversionFactor.repository";

const unitConversionFactorRepository = new UnitConversionFactorRepository();

class GetUnitConversion {
  async execute(
    data: UnitConversionFactorGet,
  ): Promise<UnitConversionFactorModel> {
    const unitConversionFactor =
      await unitConversionFactorRepository.getUnitConversion(data);

    if (!unitConversionFactor)
      throw new NotFound("Conversão de unidade não encontrada.");

    return unitConversionFactor;
  }
}

export default GetUnitConversion;
