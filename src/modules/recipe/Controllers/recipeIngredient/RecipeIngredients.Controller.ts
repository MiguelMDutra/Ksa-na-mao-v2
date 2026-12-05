import { NextFunction, Request, Response } from "express";
import CreateRecipeIngredient from "../../useCases/RecipeIngredient/CreateRecipeIngredient";
import DeleteRecipeIngredient from "../../useCases/RecipeIngredient/DeleteRecipeIngredient";
import GetRecipeIngredients from "../../useCases/RecipeIngredient/GetRecipeIngredients";
import UpdateRecipeIngredient from "../../useCases/RecipeIngredient/UpdateRecipeIngredient";
import getParamNumber from "@src/helpers/getParamNumber";
const getRecipeIngredients = new GetRecipeIngredients();
const createRecipeIngredient = new CreateRecipeIngredient();
const deleteRecipeIngredient = new DeleteRecipeIngredient();
const updateRecipeIngredients = new UpdateRecipeIngredient();

class RecipeIngredientController {
  async getRecipeIngredients(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const userId = req.user!.userId;
      const recipeIdParam = req.params.recipeId;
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

      const recipeId = getParamNumber(recipeIdParam);

      const response = await getRecipeIngredients.execute(recipeId, userId, {
        offset,
        limit,
      });
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async createRecipeIngredient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const recipeIdParam = req.params.recipeId;
      const userId = req.user!.userId;

      const recipeId = getParamNumber(recipeIdParam);

      await createRecipeIngredient.execute(data, recipeId, userId);
      res.status(201).json("Ingrediente criado com sucesso!");
    } catch (error) {
      next(error);
    }
  }

  async updateRecipeIngredient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const recipeIdParam = req.params.recipeId;
      const ingredientIdParam = req.params.ingredientId;
      const userId = req.user!.userId;

      const recipeId = getParamNumber(recipeIdParam);
      const ingredientId = getParamNumber(ingredientIdParam);

      await updateRecipeIngredients.execute(
        data,
        recipeId,
        ingredientId,
        userId,
      );
      res.status(201).json("Ingrediente atualizado com sucesso!");
    } catch (error) {
      next(error);
    }
  }

  async DeleteRecipeIngredient(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const recipeIdParam = req.params.recipeId;
      const ingredientIdParam = req.params.ingredientId;
      const userId = req.user!.userId;

      const recipeId = getParamNumber(recipeIdParam);
      const ingredientId = getParamNumber(ingredientIdParam);

      await deleteRecipeIngredient.execute(recipeId, ingredientId, userId);
      res.status(201).json("Ingrediente apagado com sucesso.");
    } catch (error) {
      next(error);
    }
  }
}

export default RecipeIngredientController;
