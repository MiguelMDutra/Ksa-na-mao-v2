import express, { NextFunction, Request, Response } from "express";
import verify from "@src/core/jwt/verifyToken";
import ShoppingListController from "@modules/shoppingList/controller/ShoppingList.Controller";

const shoppingListController = new ShoppingListController();
const R = express.Router();

R.get(
  "/pantries/:pantryIdParam/shopping-lists/:shoppingListIdParam",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListController.getShoppingListDetailsById(req, res, next),
);

R.put(
  "/pantries/:pantryIdParam/shopping-lists/:shoppingListIdParam",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListController.updateShoppingListDetailsById(req, res, next),
);

export default R;
