export interface PantryIngredientUpdateAndGetResponse {
  pantryId: number;
  ingredientId: number;
  currentQuantity: number;
  minimumQuantity: number;
  expirationDate: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date;
}
