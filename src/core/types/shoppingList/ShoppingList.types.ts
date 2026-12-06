import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class ShoppingListModel extends Model<
  InferAttributes<ShoppingListModel>,
  InferCreationAttributes<ShoppingListModel>
> {
  declare shoppingListId: number;
  declare userId: number;
  declare name: string;
  declare createdAt: Date;
  declare deletedAt: Date;
}

export interface ShoppingListCreate {
  name: string;
  userId: number;
  pantryId: number;
}

export interface ShoppingListGet {
  shoppingListId: number;
  userId: number;
  pantryId: number;
}
