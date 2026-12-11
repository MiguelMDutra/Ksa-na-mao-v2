import NotFound from "@src/core/errors/NotFound.error";
import {
  MASS_ABBREVIATIONS,
  VOLUME_ABBREVIATIONS,
} from "@src/core/constant/measurement";
import unitConverter from "@src/helpers/unit/unitConverter";
import UnitConversionFactorRepository from "@src/modules/ingredient/repository/unitConversionFactor/UnitConversionFactor.repository";
import UnitHelper from "@src/modules/ingredient/repository/units/Unit.HELPER";

const unitConversionFactorRepository = new UnitConversionFactorRepository();
const unitHelper = new UnitHelper();

class NormalizeUnit {
  async execute(
    unitId: number,
    ingredientId: number,
    quantity: number,
  ): Promise<number> {
    const unit = await unitHelper.getUnitById(unitId);

    if (!unit) throw new NotFound("Unidade não encontrada");

    if (
      MASS_ABBREVIATIONS.includes(unit.abbreviation) ||
      VOLUME_ABBREVIATIONS.includes(unit.abbreviation)
    )
      return unitConverter(quantity, unit.type, unit.abbreviation);

    const response = await unitConversionFactorRepository.getUnitConversion({
      unitId: unitId,
      ingredientId: ingredientId,
    });

    if (!response) throw new NotFound("Conversão não encontrada.");

    return unitConverter(
      quantity,
      undefined,
      undefined,
      response.equivalentAmount,
    );
  }
}

export default NormalizeUnit;
