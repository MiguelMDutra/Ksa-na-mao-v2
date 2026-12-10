import { ShoppingListModel } from "./ShoppingList.types";

export interface ShoppingListUpdateResponseHTTP {
  message: string;
  shoppingList: ShoppingListModel;
}
