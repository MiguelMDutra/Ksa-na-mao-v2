import express, { NextFunction, Request, Response } from "express";
import verify from "@src/core/jwt/verifyToken";
import RecipeController from "@modules/recipe/Controllers/Recipe.Controller";

const recipeController = new RecipeController();
const R = express.Router();

R.get("/recipes", (req: Request, res: Response, next: NextFunction) =>
  recipeController.getRecipes(req, res, next),
);

R.get(
  "/recipes/my",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeController.getAllMyRecipes(req, res, next),
);

R.get("/recipes/:recipeId", (req: Request, res: Response, next: NextFunction) =>
  recipeController.getRecipesById(req, res, next),
);

R.post("/recipes", verify, (req: Request, res: Response, next: NextFunction) =>
  recipeController.createRecipe(req, res, next),
);

R.put(
  "/recipes/:recipeId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeController.updateRecipe(req, res, next),
);

R.delete(
  "/recipes/:recipeId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeController.deleteRecipe(req, res, next),
);

R.post(
  "/recipes/:recipeId/make/:pantryId/servings/:servings",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeController.makeARecipe(req, res, next),
);

export default R;
