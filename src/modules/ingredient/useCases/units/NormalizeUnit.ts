import NotFound from "@src/core/errors/NotFound.error";
import {
  MASS_ABBREVIATIONS,
  VOLUME_ABBREVIATIONS,
} from "@src/core/constant/measurement";
import unitConverter from "@src/helpers/unit/unitConverter";
import UnitConversionFactorRepository from "@src/modules/ingredient/repository/unitConversionFactor/UnitConversionFactor.repository";
import UnitHelper from "@src/modules/ingredient/repository/units/Unit.HELPER";
import UnitRepository from "../../repository/units/Unit.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";

const unitConversionFactorRepository = new UnitConversionFactorRepository();
const unitHelper = new UnitHelper();
const unitRepository = new UnitRepository();
const ingredientHelper = new IngredientHelper();

class NormalizeUnitAndQuantity {
  async execute(
    unitId: number,
    ingredientId: number,
    quantity: number,
    userId: number,
  ): Promise<[number, number]> {
    await ingredientHelper.getAccessibleIngredient(ingredientId, userId);

    const unit = await unitHelper.getUnitById(unitId);
    if (!unit) throw new NotFound("Unidade não encontrada");

    if (unit.abbreviation === "g" || unit.abbreviation === "ml")
      return [quantity, unit.unitId];

    const unitIdResponse =
      unit.type === "Mass"
        ? await unitRepository.getUnitId("g")
        : await unitRepository.getUnitId("ml");

    if (!unitIdResponse) throw new NotFound("Unidade-base não encontrada.");

    if (
      MASS_ABBREVIATIONS.includes(unit.abbreviation) ||
      VOLUME_ABBREVIATIONS.includes(unit.abbreviation)
    )
      return [
        unitConverter(quantity, unit.type, unit.abbreviation),
        unitIdResponse.unitId,
      ];

    const response = await unitConversionFactorRepository.getUnitConversion({
      unitId: unitId,
      ingredientId: ingredientId,
    });

    if (!response) throw new NotFound("Conversão não encontrada.");

    return [
      unitConverter(quantity, undefined, undefined, response.equivalentAmount),
      unitIdResponse.unitId,
    ];
  }
}

export default NormalizeUnitAndQuantity;
