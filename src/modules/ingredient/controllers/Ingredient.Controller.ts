import { NextFunction, Request, Response } from "express";
import GetMyIngredients from "../useCases/ingredients/GetMyIngredients";
import GetAllIngredients from "../useCases/ingredients/GetAllIngredients";
import CreateIngredient from "../useCases/ingredients/CreateIngredient";
import UpdateIngredient from "../useCases/ingredients/UpdateIngredient";
import getParamNumber from "@src/helpers/getParamNumber";
const getMyIngredients = new GetMyIngredients();
const getAllIngredients = new GetAllIngredients();
const createIngredient = new CreateIngredient();
const updateIngredient = new UpdateIngredient();

class IngredientController {
  async getMyIngredients(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { offsetQuery, limitQuery } = req.query;

      const limit =
        limitQuery !== undefined &&
        isFinite(Number(limitQuery)) &&
        Number(limitQuery) > 0
          ? Number(limitQuery)
          : 20;

      const offset =
        offsetQuery !== undefined &&
        isFinite(Number(offsetQuery)) &&
        Number(offsetQuery) >= 0
          ? Number(offsetQuery)
          : 0;

      const ingredient = await getMyIngredients.execute(
        { offset, limit },
        userId,
      );
      res.status(200).json(ingredient);
    } catch (error) {
      next(error);
    }
  }

  async getAllIngredients(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { offsetQuery, limitQuery } = req.query;

      const limit =
        limitQuery !== undefined &&
        isFinite(Number(limitQuery)) &&
        Number(limitQuery) > 0
          ? Number(limitQuery)
          : 20;

      const offset =
        offsetQuery !== undefined &&
        isFinite(Number(offsetQuery)) &&
        Number(offsetQuery) >= 0
          ? Number(offsetQuery)
          : 0;

      const ingredient = await getAllIngredients.execute(
        { offset, limit },
        userId,
      );
      res.status(200).json(ingredient);
    } catch (error) {
      next(error);
    }
  }

  async createIngredient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const userRole = req.user!.role;
      const bodyData = req.body;
      const data = {
        userId,
        ...bodyData,
      };
      const ingredient = await createIngredient.execute(data, userRole);
      res.status(201).json(ingredient);
    } catch (error) {
      next(error);
    }
  }

  async updateIngredient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { userId, role } = req.user!;
      const { id } = req.params;
      const data = req.body;
      const ingredient = await updateIngredient.execute(
        data,
        getParamNumber(id),
        userId,
        role,
      );
      res.status(200).json(ingredient);
    } catch (error) {
      next(error);
    }
  }
}

export default IngredientController;
