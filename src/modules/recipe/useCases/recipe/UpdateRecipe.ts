import Forbidden from "@src/core/errors/Forbidden.error";
import { RecipeUpdate } from "@src/core/types/recipe/recipe/Recipe.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeRepo from "../../repository/recipe/Recipe.repo";
import BadRequest from "@src/core/errors/BadRequest.error";

const recipeHelper = new RecipeHelper();
const recipeRepo = new RecipeRepo();

class UpdateRecipe {
  async execute(
    data: RecipeUpdate,
    recipeId: number,
    userId: number,
  ): Promise<MessageOnly> {
    if (!(await recipeHelper.isUserOwner(userId, recipeId)))
      throw new Forbidden("Não atualize as coisas dos outros... é errado!");

    const recipe = await recipeRepo.getRecipesById(recipeId);

    const updatedData = {
      title: data.title ? data.title : recipe!.title,
      description: data.description ? data.description : recipe!.description,
      isPublic: data.isPublic ? data.isPublic : recipe!.isPublic,
      category: data.category ? data.category : recipe!.category,
    };

    if (
      updatedData.title === recipe!.dataValues.title &&
      updatedData.description === recipe!.dataValues.description &&
      updatedData.isPublic === recipe!.dataValues.isPublic &&
      updatedData.category === recipe!.dataValues.category
    )
      throw new BadRequest("Nada foi atualizado!");

    await recipeRepo.updateRecipe(updatedData, recipeId);
    return { message: "Receita atualizada com sucesso!" };
  }
}

export default UpdateRecipe;
