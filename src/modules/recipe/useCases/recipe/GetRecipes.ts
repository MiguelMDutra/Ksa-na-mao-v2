import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/recipe/Recipe.types";

const recipeRepo = new RecipeRepo();

class GetRecipes {
  async execute(offsetLimit: OffsetLimit): Promise<RecipeModel[]> {
    return await recipeRepo.getRecipes(offsetLimit);
  }
}

export default GetRecipes;
