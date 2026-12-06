import models from "@src/database/models";
import { Op } from "sequelize";
const recipeModel = models.recipe;

class RecipeHelper {
  async isUserOwner(userId: number, recipeId: number): Promise<boolean> {
    return (
      (await recipeModel.findOne({ where: { recipeId, userId } })) !== null
    );
  }

  async isRecipeAccessible(recipeId: number, userId: number): Promise<boolean> {
    return (
      (await recipeModel.findOne({
        where: { recipeId, [Op.or]: { isPublic: true, userId } },
        attributes: ["recipeId"],
      })) !== null
    );
  }

  async recipeExists(recipeId: number): Promise<boolean> {
    return (
      (await recipeModel.findOne({
        where: { recipeId },
        attributes: ["recipeId"],
      })) !== null
    );
  }
}

export default RecipeHelper;
