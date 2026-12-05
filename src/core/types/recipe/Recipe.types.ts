import { Model, InferAttributes, InferCreationAttributes } from "sequelize";
import { RecipeIngredientsCreate } from "./RecipeIngredient.types";

export class RecipeModel extends Model<
  InferAttributes<RecipeModel>,
  InferCreationAttributes<RecipeModel>
> {
  declare recipeId: number;
  declare userId: number;
  declare originalRecipeId: number;
  declare title: string;
  declare description: string;
  declare isPublic: boolean;
  declare category: string;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export interface RecipeCreate {
  userId: number;
  title: string;
  description?: string;
  recipeIngredients: RecipeIngredientsCreate[];
  isPublic: boolean;
  category: string;
}

export interface RecipeUpdate {
  title?: string;
  description?: string;
  isPublic?: boolean;
  category?: string;
}

export interface RecipeGet {
  recipeId: number;
  userId: number;
  originalRecipeId?: number;
  title: string;
  description?: string;
  isPublic: boolean;
  category: string;
  createdAt: Date;
}
