import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import { RecipeIngredientsUpdate } from "@src/core/types/recipe/RecipeIngredient.types";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientHelper from "../../repository/recipeIngredient/RecipeIngredient.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import UnitRepo from "@src/modules/ingredient/repository/units/Unit.repository";

const recipeHelper = new RecipeHelper();
const recipeIngredientHelper = new RecipeIngredientHelper();
const recipeIngredientRepo = new RecipeIngredientRepo();
const unitRepo = new UnitRepo();

class UpdateRecipeIngredient {
  async execute(
    data: RecipeIngredientsUpdate,
    recipeId: number,
    ingredientId: number,
    userId: number,
  ): Promise<boolean> {
    if (!(await recipeHelper.recipeExists(recipeId)))
      throw new BadRequest("Essa receita não existe.");

    if (data.quantity === null && data.unitId === null)
      throw new BadRequest("Os dois campos são nulos!");

    if (!(await recipeHelper.isUserOwner(userId, recipeId)))
      throw new Forbidden("Você não é o dono dessa receita!");

    const ingredientInRecipe = await recipeIngredientHelper.ingredientInRecipe(
      ingredientId,
      recipeId,
    );
    if (!ingredientInRecipe)
      throw new BadRequest("Esse ingrediente não existe.");

    const newQuantity = data.quantity
      ? data.quantity
      : ingredientInRecipe.quantity;
    const newUnitId = data.unitId ? data.unitId : ingredientInRecipe.unitId;

    if ((await unitRepo.getUnits({ unitId: newUnitId })).length === 0)
      throw new BadRequest("Unidade não encontrada.");

    if (
      ingredientInRecipe.quantity === newQuantity &&
      ingredientInRecipe.unitId === newUnitId
    )
      throw new BadRequest("Nada foi atualizado!");

    if (
      (await recipeIngredientRepo.updateRecipeIngredient(
        data,
        recipeId,
        ingredientId,
      )) > 0
    )
      return true;
    return false;
  }
}

export default UpdateRecipeIngredient;
