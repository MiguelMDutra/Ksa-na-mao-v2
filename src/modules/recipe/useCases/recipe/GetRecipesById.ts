import NotFound from "@src/core/errors/NotFound.error";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/recipe/Recipe.types";

const recipeRepo = new RecipeRepo();

class GetRecipesById {
  async execute(recipeId: number): Promise<RecipeModel> {
    const response = await recipeRepo.getRecipesById(recipeId);
    if (response) return response;
    throw new NotFound("Receita não encontrada.");
  }
}

export default GetRecipesById;
