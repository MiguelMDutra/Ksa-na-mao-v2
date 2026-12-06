import BadRequest from "@src/core/errors/BadRequest.error";
import {
  IngredientCreate,
  IngredientModel,
} from "@src/core/types/ingredient/Ingredient.types";
import IngredientRepository from "../../repository/ingredients/Ingredient.repository";
const ingredientRepository = new IngredientRepository();

class CreateIngredient {
  async execute(data: IngredientCreate): Promise<IngredientModel> {
    if (data.name) {
      const response = await ingredientRepository.createIngredient(data);
      return response;
    }
    throw new BadRequest("O ingrediente precisa de um nome");
  }
}

export default CreateIngredient;
