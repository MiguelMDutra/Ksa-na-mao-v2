import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import NotFound from "@src/core/errors/NotFound.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeRepo from "../../repository/recipe/Recipe.repo";

const recipeHelper = new RecipeHelper();
const recipeRepo = new RecipeRepo();

class DeleteRecipe {
  async execute(recipeId: number, userId: number): Promise<MessageOnly> {
    if (!(await recipeHelper.recipeExists(recipeId)))
      throw new NotFound("A receita não existe.");
    if (!(await recipeHelper.isUserOwner(userId, recipeId)))
      throw new Forbidden("Não atualize as coisas dos outros... é errado!");

    const deleted = await recipeRepo.deleteRecipe(recipeId);
    if (deleted > 0) return { message: "Receita apagada com sucesso!" };
    throw new BadRequest("Nada foi apagado.");
  }
}

export default DeleteRecipe;
