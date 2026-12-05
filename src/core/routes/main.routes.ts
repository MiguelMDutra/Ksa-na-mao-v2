import express, { Express } from "express";
import user from "@modules/users/routes/users.main.routes";
import pantry from "@modules/pantry/routes/pantry.routes";
import ingredient from "@modules/ingredient/routes/ingredientes.routes";
import pantryIngredient from "@modules/pantry/routes/pantryIngredient.routes";
import units from "@modules/ingredient/routes/unit.routes";
import recipeIngredient from "@modules/recipe/routes/recipeIngredient.routes";
import recipe from "@modules/recipe/routes/recipe.routes";

function Routes(app: Express): void {
  app.use(express.json());
  app.use(user);
  app.use(pantry);
  app.use(ingredient);
  app.use(pantryIngredient);
  app.use(units);
  app.use(recipeIngredient);
  app.use(recipe);
}

export default Routes;
