import express, { NextFunction, Request, Response } from "express";
import verify from "@src/core/jwt/verifyToken";
import PreparationRecordsController from "@modules/recipe/Controllers/PreparationRecord.Controller";

const preparationRecordsController = new PreparationRecordsController();
const R = express.Router();

R.get(
  "/preparation-records",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    preparationRecordsController.getPreparationRecords(req, res, next),
);

R.get(
  "/preparation-records/:recipeId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    preparationRecordsController.getPreparationRecordsById(req, res, next),
);

R.put(
  "/preparation-records/:recipeId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    preparationRecordsController.updatePreparationRecords(req, res, next),
);

R.delete(
  "/preparation-records/:recipeId",
  verify,
  (req: Request, res: Response, next: NextFunction) =>
    preparationRecordsController.deletePreparationRecords(req, res, next),
);

export default R;
