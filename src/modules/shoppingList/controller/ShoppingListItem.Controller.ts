import { NextFunction, Request, Response } from "express";
import getParamNumber from "@src/helpers/getParamNumber";

import BuyShoppingListItem from "../useCases/ShoppingListItem/BuyShoppingListItem";
import CreateShoppingListItem from "../useCases/ShoppingListItem/CreateShoppingListItems";
import DeleteShoppingListItem from "../useCases/ShoppingListItem/DeleteShoppingListItems";
import GetAllShoppingListItems from "../useCases/ShoppingListItem/GetAllShoppingListItems";
import GetShoppingListItem from "../useCases/ShoppingListItem/GetShoppingListItem";
import UpdateShoppingListItem from "../useCases/ShoppingListItem/UpdateShoppingListItems";
import pagination from "@src/helpers/pagination";

const buyShoppingListItem = new BuyShoppingListItem();
const createShoppingListItem = new CreateShoppingListItem();
const deleteShoppingListItem = new DeleteShoppingListItem();
const getAllShoppingListItems = new GetAllShoppingListItems();
const getShoppingListItem = new GetShoppingListItem();
const updateShoppingListItem = new UpdateShoppingListItem();

class ShoppingListItemController {
  async createShoppingListItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const userId = req.user!.userId;

      const response = await createShoppingListItem.execute(
        data,
        pantryId,
        userId,
      );

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async buyShoppingListItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { data } = req.body;
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const userId = req.user!.userId;

      const response = await buyShoppingListItem.execute(
        data,
        pantryId,
        userId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getAllShoppingListItems(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { page, limit } = req.query;
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const userId = req.user!.userId;

      const limitQuery = getParamNumber(limit, 20);
      const offset = pagination(getParamNumber(page, 1), limitQuery);

      const response = await getAllShoppingListItems.execute(pantryId, userId, {
        offset,
        limit: limitQuery,
      });

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getShoppingListItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const ingredientId = getParamNumber(req.params.ingredientIdParam);
      const userId = req.user!.userId;

      const response = await getShoppingListItem.execute(
        pantryId,
        ingredientId,
        userId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateShoppingListItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const userId = req.user!.userId;

      const response = await updateShoppingListItem.execute(
        data,
        pantryId,
        userId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteShoppingListItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ingredientIds: number[] = req.body.ingredientIds;
      const pantryId = getParamNumber(req.params.pantryIdParam);
      const userId = req.user!.userId;

      const response = await deleteShoppingListItem.execute(
        ingredientIds,
        pantryId,
        userId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default ShoppingListItemController;
