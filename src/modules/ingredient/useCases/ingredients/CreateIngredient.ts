import BadRequest from "@src/core/errors/BadRequest.error";
import {
  IngredientCreate,
  IngredientModel,
} from "@src/core/types/ingredient/Ingredient.types";
import IngredientRepository from "../../repository/ingredients/Ingredient.repository";
import Conflict from "@src/core/errors/Conflict.error";
const ingredientRepository = new IngredientRepository();

class CreateIngredient {
  async execute(
    data: IngredientCreate,
    userRole: string,
  ): Promise<IngredientModel> {
    if (!data)
      throw new BadRequest(
        "É preciso de informações pra criar um ingrediente!",
      );

    if (!data.name || !data.type)
      throw new BadRequest("O ingrediente precisa de um nome e um tipo");

    if (userRole !== "admin") data.isPublic = false;

    const [ingredientModel, created] =
      await ingredientRepository.createIngredient(data);

    if (!created)
      throw new Conflict("Você já tem um ingrediente com esse nome");

    return ingredientModel;
  }
}

export default CreateIngredient;
