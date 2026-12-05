import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class RecipeIngredientModel extends Model<
  InferAttributes<RecipeIngredientModel>,
  InferCreationAttributes<RecipeIngredientModel>
> {
  declare recipeIngredientId: number;
  declare ingredientId: number;
  declare unitId: number;
  declare recipeId: number;
  declare quantity: number;
  declare createdAt: Date;
  declare updatedAt: Date;
}

export interface RecipeIngredientsCreate {
  recipeId: number;
  unitId: number;
  ingredientId: number;
  quantity: number;
}

export interface RecipeIngredientsUpdate {
  unitId?: number;
  quantity?: number;
}

export interface RecipeIngredientsGet {
  recipeId: number;
  unitId: number;
  abbreviation: string;
  ingredientId: number;
  name: string;
  quantity: number;
}
