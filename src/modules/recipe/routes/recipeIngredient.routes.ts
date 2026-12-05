import express, { NextFunction, Request, Response } from "express";
import verify from "@src/core/jwt/verifyToken";
import RecipeIngredientController from "../Controllers/recipeIngredient/RecipeIngredients.Controller";

const recipeIngredientController = new RecipeIngredientController();
const R = express.Router();

R.get(
  "/recipes/:recipeId/ingredients",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeIngredientController.getRecipeIngredients(req, res, next),
);

R.post(
  "/recipes/:recipeId/ingredients",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeIngredientController.createRecipeIngredient(req, res, next),
);

R.put(
  "/recipes/:recipeId/ingredients/:ingredientId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeIngredientController.updateRecipeIngredient(req, res, next),
);

R.delete(
  "/recipes/:recipeId/ingredients/:ingredientId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    recipeIngredientController.DeleteRecipeIngredient(req, res, next),
);

export default R;
