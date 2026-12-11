import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class UnitConversionFactorModel extends Model<
  InferAttributes<UnitConversionFactorModel>,
  InferCreationAttributes<UnitConversionFactorModel>
> {
  declare unitId: number;
  declare ingredientId: number;
  declare equivalentAmount: number;
}

export interface UnitConversionFactorCreate {
  unitId: number;
  ingredientId: number;
  equivalentAmount: number;
}

export interface UnitConversionFactorUpdate {
  equivalentAmount: number;
}

export interface UnitConversionFactorGet {
  unitId: number;
  ingredientId: number;
}
