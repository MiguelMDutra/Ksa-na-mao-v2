import { Model, InferAttributes, InferCreationAttributes } from "sequelize";

export class ShoppingListItemModel extends Model<
  InferAttributes<ShoppingListItemModel>,
  InferCreationAttributes<ShoppingListItemModel>
> {
  declare shoppingListItemId: number;
  declare shoppingListId: number;
  declare ingredientId: number;
  declare unitId: number;
  declare amount: number;
  declare purchasedAt: Date;
  declare createdAt: Date;
  declare updatedAt: Date;
}

export interface ListItemCreate {
  shoppingListId: number;
  ingredientId: number;
  quantity: number;
  amount: number;
  unitId: number;
  purchasedAt?: Date;
}

export interface ListItemUpdate {
  ingredientId: number;
  quantity?: number;
  amount: number;
  unitId: number;
}

export interface ListItemBuy {
  shoppingListId: number;
  ingredientId: number;
  amount: number;
  quantity: number;
  unitId: number;
  minimumQuantity?: number;
  expirationDate?: Date;
  purchasedAt?: Date;
}

export interface ListItemGet {
  shoppingListItemId: number;
  shoppingListId: number;
  ingredientId: number;
  name: string;
  unitId: number;
  abbreviation: string;
  amount: number;
  purchasedAt?: Date;
}
