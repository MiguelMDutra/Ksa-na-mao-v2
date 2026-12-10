import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class PreparationRecordsModel extends Model<
  InferAttributes<PreparationRecordsModel>,
  InferCreationAttributes<PreparationRecordsModel>
> {
  declare userId: number;
  declare recipeId: number;
  declare servings: number;
  declare createdAt: Date;
  declare deletedAt: Date;
}

export interface PreparationRecordGet {
  recipeId: number;
  servings: number;
  createdAt: Date;
  title: string;
  category: string;
  userId: string;
  username: string;
  name: string;
  pfp: string;
}

export interface PreparationRecordsUpdate {
  servings: number;
}
