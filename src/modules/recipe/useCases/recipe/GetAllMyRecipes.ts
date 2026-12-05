import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/Recipe.types";
import { WhereOptions } from "sequelize";

const rr = new RecipeRepo();

class GetAllMyRecipes {
  async execute(
    offsetLimit: OffsetLimit,
    where: WhereOptions,
  ): Promise<RecipeModel[]> {
    return await rr.getAllMyRecipes(where, offsetLimit);
  }
}

export default GetAllMyRecipes;
