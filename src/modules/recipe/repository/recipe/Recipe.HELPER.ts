import models from "@src/database/models";
const recipeModel = models.recipe;

class RecipeHelper {
  async isUserOwner(userId: number, recipeId: number): Promise<boolean> {
    return (
      (await recipeModel.findOne({ where: { recipeId, userId } })) !== null
    );
  }
}

export default RecipeHelper;
