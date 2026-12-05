import BadRequest from "@src/core/errors/BadRequest.error";
import {
  RecipeCreateOrUpdate,
  RecipeModel,
} from "@src/core/types/recipe/Recipe.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import models from "@src/database/models";
import CreateRecipeIngredient from "../RecipeIngredient/CreateRecipeIngredient";
const createRecipeIngredient = new CreateRecipeIngredient();

const rr = new RecipeRepo();

const sequelize = models.sequelize;

class PostRecipe {
  async execute(
    data: RecipeCreateOrUpdate,
    userId: number,
  ): Promise<MessageOnly> {
    await sequelize.transaction(async (t) => {
      const [recipe, created]: [RecipeModel, boolean] = await rr.postRecipe(
        data,
        userId,
        t,
      );
      if (!created)
        throw new BadRequest("Você já tem uma receita com esse nome!");
      await createRecipeIngredient.execute(
        data.recipeIngredients,
        recipe.recipeId,
        userId,
        t,
      );
    });

    return { message: "Receita criada com sucesso!" };
  }
}

export default PostRecipe;
