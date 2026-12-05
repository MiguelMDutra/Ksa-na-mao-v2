import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/Recipe.types";

const rr = new RecipeRepo();

class GetRecipes {
  async execute(offsetLimit: OffsetLimit): Promise<RecipeModel[]> {
    return await rr.getRecipes(offsetLimit);
  }
}

export default GetRecipes;
