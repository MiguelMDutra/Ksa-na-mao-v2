import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/recipe/Recipe.types";
import { WhereOptions } from "sequelize";

const recipeRepo = new RecipeRepo();

class GetAllMyRecipes {
  async execute(
    offsetLimit: OffsetLimit,
    where: WhereOptions,
  ): Promise<RecipeModel[]> {
    return await recipeRepo.getAllMyRecipes(where, offsetLimit);
  }
}

export default GetAllMyRecipes;
