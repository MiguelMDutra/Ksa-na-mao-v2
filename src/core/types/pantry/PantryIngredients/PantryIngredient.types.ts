import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class PantryIngredientModel extends Model<
  InferAttributes<PantryIngredientModel>,
  InferCreationAttributes<PantryIngredientModel>
> {
  declare pantryId: number;
  declare ingredientId: number;
  declare unitId: number;
  declare currentQuantity: number;
  declare minimumQuantity: number;
  declare expirationDate: Date;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export interface PantryIngredientCreate {
  ingredientId: number;
  unitId: number;
  currentQuantity?: number;
  minimumQuantity?: number;
  expirationDate?: Date;
}

export interface PantryIngredientUpdate {
  unitId: number;
  ingredientId: number;
  currentQuantity?: number;
  minimumQuantity?: number;
  expirationDate?: Date;
}

export interface PantryIngredientUpdateWithoutUnitId {
  unitId?: number;
  ingredientId: number;
  currentQuantity?: number;
  minimumQuantity?: number;
  expirationDate?: Date;
}
