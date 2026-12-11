import BadRequest from "@src/core/errors/BadRequest.error";
import Conflict from "@src/core/errors/Conflict.error";
import {
  UnitConversionFactorCreate,
  UnitConversionFactorModel,
} from "@src/core/types/ingredient/unitConversionFactor.types";
import UnitConversionFactorRepository from "../../repository/unitConversionFactor/UnitConversionFactor.repository";

const unitConversionFactorRepository = new UnitConversionFactorRepository();

class CreateUnitConversionFactor {
  async execute(
    data: UnitConversionFactorCreate,
  ): Promise<UnitConversionFactorModel> {
    if (!data)
      throw new BadRequest(
        "É preciso de informações para criar uma conversão de unidade!",
      );

    if (!data.ingredientId || !data.unitId || !data.equivalentAmount)
      throw new BadRequest(
        "A conversão precisa de um ingrediente, uma unidade e uma quantidade equivalente.",
      );

    const [unitConversionFactor, created] =
      await unitConversionFactorRepository.createUnitConversion(data);

    if (!created)
      throw new Conflict(
        "Já existe uma conversão cadastrada para esse ingrediente e essa unidade.",
      );

    return unitConversionFactor;
  }
}

export default CreateUnitConversionFactor;
