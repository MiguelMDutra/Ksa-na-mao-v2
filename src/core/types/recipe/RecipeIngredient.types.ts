import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class PantryIngredient extends Model<
  InferAttributes<PantryIngredient>,
  InferCreationAttributes<PantryIngredient>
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
