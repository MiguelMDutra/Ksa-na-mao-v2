import { Request, Response } from "express";
import CreatePantryIngredient from "../useCases/pantryIngredient/CreatePantryIngredient";
import UpdatePantryIngredient from "../useCases/pantryIngredient/UpdatePantryIngredients";
import GetPantryIngredients from "../useCases/pantryIngredient/GetPantryIngredients";
import pagination from "@src/helpers/pagination";
import getParamNumber from "@src/helpers/getParamNumber";
import createWhere from "@src/helpers/createWhere";

const getPantryIngredients = new GetPantryIngredients();
const createPantryIngredient = new CreatePantryIngredient();
const updatePantryIngredient = new UpdatePantryIngredient();

class PantryIngredientController {
  async getPantryIngredients(req: Request, res: Response): Promise<void> {
    const { userId } = req.user!;
    const { pantryId } = req.params;
    const { page, limit } = req.query;
    const {
      ingredientId,
      currentQuantity,
      minimumQuantity,
      expirationDate,
      createdAt,
      updatedAt,
      deletedAt,
    } = req.query;

    const where = createWhere({
      pantryId: getParamNumber(pantryId),
      ingredientId,
      currentQuantity,
      minimumQuantity,
      expirationDate,
      createdAt,
      updatedAt,
      deletedAt,
    });

    const response = await getPantryIngredients.execute(
      getParamNumber(pantryId),
      userId,
      {
        offset:
          pagination(getParamNumber(page)) - 5 > 0
            ? pagination(getParamNumber(page)) - 5
            : 0,
        limit: getParamNumber(limit) > 0 ? getParamNumber(limit) : 5,
      },
      where,
    );

    res.status(200).json(response);
  }

  async create(req: Request, res: Response): Promise<void> {
    const { pantryId } = req.params;
    const ingredients = req.body;
    const { userId } = req.user!;

    const response = await createPantryIngredient.execute(
      getParamNumber(pantryId),
      ingredients,
      userId,
    );

    res.status(201).json({
      message: "Ingredientes adicionados à despensa com sucesso!",
      pantryIngredients: response,
    });
  }

  async update(req: Request, res: Response): Promise<void> {
    const { pantryId } = req.params;
    const data = req.body;
    const { userId } = req.user!;

    const response = await updatePantryIngredient.execute(
      data,
      getParamNumber(pantryId),
      userId,
    );

    res.status(200).json({
      message: "Ingredientes atualizados com sucesso!",
      data: response,
    });
  }
}

export default PantryIngredientController;
