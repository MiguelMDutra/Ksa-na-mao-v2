import {
  UnitConversionFactorCreate,
  UnitConversionFactorGet,
  UnitConversionFactorModel,
} from "@src/core/types/ingredient/unitConversionFactor.types";
import models from "@src/database/models";
import { Transaction } from "sequelize";

const unitConversionFactorModel = models.unitConversionFactor;

class UnitConversionFactorRepository {
  async createUnitConversion(
    data: UnitConversionFactorCreate,
    t?: Transaction,
  ): Promise<[UnitConversionFactorModel, boolean]> {
    const [unitConversionFactor, created] =
      await unitConversionFactorModel.findOrCreate({
        where: {
          ingredientId: data.ingredientId,
          unitId: data.unitId,
        },
        defaults: {
          ingredientId: data.ingredientId,
          unitId: data.unitId,
          equivalentAmount: data.equivalentAmount,
        },
        transaction: t,
      });

    return [unitConversionFactor, created];
  }

  async getUnitConversion(
    data: UnitConversionFactorGet,
  ): Promise<UnitConversionFactorModel | null> {
    return await unitConversionFactorModel.findOne({
      where: { ingredientId: data.ingredientId, unitId: data.unitId },
    });
  }

  async updateUnitConversion(
    equivalentAmount: number,
    data: UnitConversionFactorGet,
  ): Promise<number> {
    const [affectedCount] = await unitConversionFactorModel.update(
      { equivalentAmount },
      {
        where: {
          ingredientId: data.ingredientId,
          unitId: data.unitId,
        },
      },
    );

    return affectedCount;
  }

  async deleteUnitConversion(data: UnitConversionFactorGet): Promise<number> {
    const destroy = await unitConversionFactorModel.destroy({
      where: { ingredientId: data.ingredientId, unitId: data.unitId },
    });
    return destroy;
  }
}

export default UnitConversionFactorRepository;
