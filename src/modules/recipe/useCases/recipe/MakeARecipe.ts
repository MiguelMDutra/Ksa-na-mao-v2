import BadRequest from "@src/core/errors/BadRequest.error";
import { RecipeIngredientsCreate } from "@src/core/types/recipe/RecipeIngredient.types";
import { MakeARecipeResponse } from "@src/core/types/recipe/recipe/Recipe.response";
import PantryIngredientHelper from "@src/modules/pantry/repository/pantryIngredient/PantryIngredient.HELPER";
import PantryIngredientRepository from "@src/modules/pantry/repository/pantryIngredient/PantryIngredient.repository";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";
import PreparationRecordsRepository from "../../repository/preparationRecord/PreparationRecords.repository";
import models from "@src/database/models";

const pantryIngredientHelper = new PantryIngredientHelper();
const pantryIngredientRepository = new PantryIngredientRepository();
const recipeHelper = new RecipeHelper();
const recipeIngredientRepo = new RecipeIngredientRepo();
const preparationRecordsRepository = new PreparationRecordsRepository();
const sequelize = models.sequelize;

class MakeARecipe {
  async execute(
    servings: number,
    recipeId: number,
    userId: number,
    pantryId: number,
  ): Promise<MakeARecipeResponse> {
    const recipe = await recipeHelper.isRecipeAccessible(recipeId, userId);

    if (!recipe) throw new BadRequest("Essa receita não existe");
    const missing = [];
    const ingredients =
      await recipeIngredientRepo.getRecipeIngredients(recipeId);

    await Promise.all(
      ingredients.map(async (ingredient: RecipeIngredientsCreate) => {
        const requiredQuantity = ingredient.quantity * servings;

        const userIngredient = await pantryIngredientHelper.findOneIngredient(
          ingredient.ingredientId,
          pantryId,
        );

        if (!userIngredient) {
          missing.push(ingredient);
          return;
        }

        if (requiredQuantity > userIngredient.currentQuantity) {
          missing.push(ingredient);
        }
      }),
    );

    if (missing.length > 0)
      throw new BadRequest("Você não consegue fazer essa receita!");

    await sequelize.transaction(async (t) => {
      await Promise.all(
        ingredients.map(async (ingredient: RecipeIngredientsCreate) => {
          const userIngredient = await pantryIngredientHelper.findOneIngredient(
            ingredient.ingredientId,
            pantryId,
          );

          await pantryIngredientRepository.addQuantity(
            userIngredient!,
            -(ingredient.quantity * servings),
            t,
          );

          //   If (diff <= userIngredients!.minimumQuantity) {
          //     Const [lowOn, created] = await shoppingListItemModel.findOrCreate({
          //       Where: { ingredientId: ingredient.id, shoppingListId: pantryId },
          //     });
          //     If (created) {
          //       Await notificationModel.create({
          //         UserId: userId,
          //         Type: `O alimento: ${ingredient.ingredient.name} está com ${diff}${ingredient.unit}. Logo, ele foi para o seu carrinho de compras!`,
          //       });
          //     } else {
          //       Await notificationModel.create({
          //         UserId: userId,
          //         Type: `O alimento: ${ingredient.ingredient.name} que já estava no carrinho está cada vez mais escasso! Tente comprar ele para não ficar precisando! :)`,
          //       });
          //     }
          //   }
        }),
      );
    });

    const preparationRecord =
      await preparationRecordsRepository.createPreparationRecord(
        servings,
        userId,
        recipeId,
      );

    return {
      message: "Receita feita com sucesso! Bom apetite!",
      preparationRecord,
    };
  }
}

export default MakeARecipe;
