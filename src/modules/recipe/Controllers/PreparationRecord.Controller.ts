import { NextFunction, Request, Response } from "express";

import DeletePreparationRecords from "../useCases/PreparationRecord/DeletePreparationRecord";
import GetPreparationRecords from "../useCases/PreparationRecord/GetPreparationRecords";
import GetPreparationRecordsById from "../useCases/PreparationRecord/GetPreparationRecordsById";
import UpdatePreparationRecords from "../useCases/PreparationRecord/UpdatePreparationRecord";

import getParamNumber from "@src/helpers/getParamNumber";
import pagination from "@src/helpers/pagination";
import createWhere from "@src/helpers/createWhere";

const deletePreparationRecords = new DeletePreparationRecords();
const getPreparationRecords = new GetPreparationRecords();
const getPreparationRecordsById = new GetPreparationRecordsById();
const updatePreparationRecords = new UpdatePreparationRecords();

class PreparationRecordsController {
  async getPreparationRecords(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { page, limit, ...filters } = req.query;

      const limitQuery = getParamNumber(limit, 20);
      const offset = pagination(getParamNumber(page, 1), limitQuery);

      const where = createWhere({
        ...filters,
        userId,
      });

      const response = await getPreparationRecords.execute(
        {
          offset,
          limit: limitQuery,
        },
        where,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getPreparationRecordsById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const recipeId = getParamNumber(req.params.recipeId);

      const response = await getPreparationRecordsById.execute(
        userId,
        recipeId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updatePreparationRecords(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const recipeId = getParamNumber(req.params.recipeId);
      const userId = req.user!.userId;

      const response = await updatePreparationRecords.execute(
        data,
        userId,
        recipeId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deletePreparationRecords(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const recipeId = getParamNumber(req.params.recipeId);
      const userId = req.user!.userId;

      const response = await deletePreparationRecords.execute(userId, recipeId);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default PreparationRecordsController;
