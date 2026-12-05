import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/Recipe.types";

const rr = new RecipeRepo();

class GetAllMyRecipes {
  async execute(
    userId: number,
    offsetLimit: OffsetLimit,
  ): Promise<RecipeModel[]> {
    return await rr.getAllMyRecipes(userId, offsetLimit);
  }
}

export default GetAllMyRecipes;
