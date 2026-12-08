import { NextFunction, Request, Response } from "express";
import GetShoppingListDetailsById from "../useCases/ShoppingList/GetShoppingListDetailsById";
import UpdateShoppingListDetailsById from "../useCases/ShoppingList/UpdateShoppingList";
import getParamNumber from "@src/helpers/getParamNumber";

const getShoppingListDetailsById = new GetShoppingListDetailsById();
const updateShoppingListDetailsById = new UpdateShoppingListDetailsById();

class RecipeController {
  async getShoppingListDetailsById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { pantryIdParam, shoppingListIdParam } = req.params;
      const userId = req.user!.userId;

      const response = await getShoppingListDetailsById.execute(
        getParamNumber(shoppingListIdParam),
        getParamNumber(pantryIdParam),
        userId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateShoppingListDetailsById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const { pantryIdParam, shoppingListIdParam } = req.params;
      const userId = req.user!.userId;

      const response = await updateShoppingListDetailsById.execute(
        data,
        userId,
        getParamNumber(pantryIdParam),
        getParamNumber(shoppingListIdParam),
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default RecipeController;
