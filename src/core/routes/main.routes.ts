import express, { Express } from "express";
import user from "./user/users.main.routes";
import pantry from "./pantry/pantry.routes";
import ingredient from "./ingredient/ingredientes.routes";
import pantryIngredient from "@src/core/routes/pantry/pantryIngredient.routes";
import units from "./ingredient/unit.routes";
import recipeIngredient from "./recipe/recipeIngredient.routes";
import recipe from "./recipe/recipe.routes";
import shoppingList from "./ShoppingList/shoppingList.routes";
import shoppingListItems from "./ShoppingList/shoppingListItems.routes";
import preparationRecords from "./recipe/preparationRecord.routes";

function Routes(app: Express): void {
  app.use(express.json());
  app.use(user);
  app.use(pantry);
  app.use(ingredient);
  app.use(pantryIngredient);
  app.use(units);
  app.use(recipeIngredient);
  app.use(recipe);
  app.use(shoppingList);
  app.use(shoppingListItems);
  app.use(preparationRecords);
}

export default Routes;
