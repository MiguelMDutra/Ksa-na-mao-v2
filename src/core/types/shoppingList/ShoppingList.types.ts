import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class ShoppingListModel extends Model<
  InferAttributes<ShoppingListModel>,
  InferCreationAttributes<ShoppingListModel>
> {
  declare shoppingListId: number;
  declare pantryId: number;
  declare userId: number;
  declare name: string;
  declare createdAt: Date;
  declare updatedAt: Date;
  declare deletedAt: Date;
}

export interface ShoppingListCreate {
  name: string;
  userId: number;
  pantryId: number;
}

export interface ShoppingListUpdate {
  shoppingListId: number;
  userId: number;
}
