import RecipeRepo from "../../repository/recipe/Recipe.repo";
import { RecipeModel } from "@src/core/types/recipe/Recipe.types";

const rr = new RecipeRepo();

class GetRecipesById {
  async execute(recipeId: number): Promise<RecipeModel | null> {
    return await rr.getRecipesById(recipeId);
  }
}

export default GetRecipesById;
