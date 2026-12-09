import BadRequest from "@src/core/errors/BadRequest.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import AppError from "@src/core/errors/AppError.error";
import { IngredientUpdate } from "@src/core/types/ingredient/Ingredient.types";
import IngredientHelper from "../../repository/ingredients/Ingredients.HELPER";
import IngredientRepo from "../../repository/ingredients/Ingredient.repository";

const ingredientHelper = new IngredientHelper();
const ingredientRepo = new IngredientRepo();

class UpdateIngredient {
  async execute(
    data: IngredientUpdate,
    id: number,
    userId: number,
    role: string,
  ): Promise<object> {
    if (
      Object.keys(data).length === 0 ||
      (!data.name.trim() && !data.type && !data.isPublic)
    ) {
      throw new BadRequest("Você precisa mudar algo para atualizar!");
    }

    if (data.isPublic === true && role !== "admin")
      throw new Forbidden(
        "Você não pode alterar a visibilidade dos ingredientes!",
      );

    const ingredient = await ingredientHelper.findUsersIngredient({
      userId: userId,
      ingredientId: id,
    });

    if (!ingredient)
      throw new Forbidden(
        "Você não tem permissão para atualizar esse ingrediente!",
      );

    data.name = data.name !== null ? data.name : ingredient.name;

    const newType =
      data.type === "Solido" || data.type === "Liquido"
        ? data.type
        : ingredient.type;
    data.type = newType as "Solido" | "Liquido";

    const newIsPublic =
      typeof data.isPublic === "boolean" ? data.isPublic : ingredient.isPublic;
    data.isPublic = newIsPublic as boolean;

    if (
      data.name === ingredient.name &&
      data.isPublic === ingredient.isPublic &&
      data.type === ingredient.type
    ) {
      throw new BadRequest("Você precisa mudar algo para atualizar.");
    }

    const response = await ingredientRepo.update(data, {
      userId: userId,
      ingredientId: id,
    });
    if (response === 0) throw new BadRequest("Nada foi atualizado.");
    else return { message: "Ingrediente atualizado com sucesso!" };
  }
}

export default UpdateIngredient;
