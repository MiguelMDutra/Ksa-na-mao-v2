import { NextFunction, Request, Response } from "express";

import DeleteRecipe from "../useCases/recipe/DeleteRecipe";
import GetAllMyRecipes from "../useCases/recipe/GetAllMyRecipes";
import GetRecipes from "../useCases/recipe/GetRecipes";
import GetRecipesById from "../useCases/recipe/GetRecipesById";
import MakeARecipe from "../useCases/recipe/MakeARecipe";
import PostRecipe from "../useCases/recipe/PostRecipe";
import UpdateRecipe from "../useCases/recipe/UpdateRecipe";

import getParamNumber from "@src/helpers/getParamNumber";
import pagination from "@src/helpers/pagination";
import createWhere from "@src/helpers/createWhere";

const deleteRecipe = new DeleteRecipe();
const getAllMyRecipes = new GetAllMyRecipes();
const getRecipes = new GetRecipes();
const getRecipesById = new GetRecipesById();
const makeARecipe = new MakeARecipe();
const postRecipe = new PostRecipe();
const updateRecipe = new UpdateRecipe();

class RecipeController {
  async getRecipes(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { page, limit } = req.query;

      const limitQuery = getParamNumber(limit, 20);
      const offset = pagination(getParamNumber(page, 1), limitQuery);

      const response = await getRecipes.execute({
        offset,
        limit: limitQuery,
      });

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async getAllMyRecipes(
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

      const response = await getAllMyRecipes.execute(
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

  async getRecipesById(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const recipeId = getParamNumber(req.params.recipeId);

      const response = await getRecipesById.execute(recipeId);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async createRecipe(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const userId = req.user!.userId;

      const response = await postRecipe.execute(data, userId);

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateRecipe(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const recipeId = getParamNumber(req.params.recipeId);
      const userId = req.user!.userId;

      const response = await updateRecipe.execute(data, recipeId, userId);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deleteRecipe(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const recipeId = getParamNumber(req.params.recipeId);
      const userId = req.user!.userId;

      const response = await deleteRecipe.execute(recipeId, userId);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async makeARecipe(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const servings = getParamNumber(req.params.servings, 1);
      const recipeId = getParamNumber(req.params.recipeId);
      const userId = req.user!.userId;
      const pantryId = getParamNumber(req.params.pantryId);

      const response = await makeARecipe.execute(
        servings,
        recipeId,
        userId,
        pantryId,
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default RecipeController;
