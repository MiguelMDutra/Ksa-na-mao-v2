import express, { NextFunction, Request, Response } from "express";
import verify from "@src/core/jwt/verifyToken";
import ShoppingListItemController from "@modules/shoppingList/controller/ShoppingListItem.Controller";

const shoppingListItemController = new ShoppingListItemController();
const R = express.Router();

R.post(
  "/pantries/:pantryIdParam/shopping-list-items",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.createShoppingListItem(req, res, next),
);

R.post(
  "/pantries/:pantryIdParam/shopping-list-items/buy",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.buyShoppingListItem(req, res, next),
);

R.get(
  "/pantries/:pantryIdParam/shopping-list-items",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.getAllShoppingListItems(req, res, next),
);

R.get(
  "/pantries/:pantryIdParam/shopping-list-items/:ingredientIdParam",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.getShoppingListItem(req, res, next),
);

R.put(
  "/pantries/:pantryIdParam/shopping-list-items",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.updateShoppingListItem(req, res, next),
);

R.delete(
  "/pantries/:pantryIdParam/shopping-list-items",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    shoppingListItemController.deleteShoppingListItem(req, res, next),
);

export default R;
