import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import { RecipeIngredientsUpdate } from "@src/core/types/recipe/RecipeIngredient.types";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientHelper from "../../repository/recipeIngredient/RecipeIngredient.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import UnitRepo from "@src/modules/ingredient/repository/units/Unit.repository";

const rh = new RecipeHelper();
const rih = new RecipeIngredientHelper();
const rir = new RecipeIngredientRepo();
const ur = new UnitRepo();

class UpdateRecipeIngredient {
  async execute(
    data: RecipeIngredientsUpdate,
    recipeId: number,
    ingredientId: number,
    userId: number,
  ): Promise<boolean> {
    if (!(await rh.recipeExists(recipeId)))
      throw new BadRequest("Essa receita não existe.");

    if (data.quantity === null && data.unitId === null)
      throw new BadRequest("Os dois campos são nulos!");

    if (!(await rh.isUserOwner(userId, recipeId)))
      throw new Forbidden("Você não é o dono dessa receita!");

    const ingredientInRecipe = await rih.ingredientInRecipe(
      ingredientId,
      recipeId,
    );
    if (!ingredientInRecipe)
      throw new BadRequest("Esse ingrediente não existe.");

    const newQuantity = data.quantity
      ? data.quantity
      : ingredientInRecipe.quantity;
    const newUnitId = data.unitId ? data.unitId : ingredientInRecipe.unitId;

    if ((await ur.getUnits({ unitId: newUnitId })).length === 0)
      throw new BadRequest("Unidade não encontrada.");

    if (
      ingredientInRecipe.quantity === newQuantity &&
      ingredientInRecipe.unitId === newUnitId
    )
      throw new BadRequest("Nada foi atualizado!");

    if ((await rir.updateRecipeIngredient(data, recipeId, ingredientId)) > 0)
      return true;
    return false;
  }
}

export default UpdateRecipeIngredient;
