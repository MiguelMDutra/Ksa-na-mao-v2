import BadRequest from "@src/core/errors/BadRequest.error";
import { RecipeIngredientsCreate } from "@src/core/types/recipe/RecipeIngredient.types";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import PantryIngredientHelper from "@src/modules/pantry/repository/pantryIngredient/PantryIngredient.HELPER";
import PantryIngredientRepository from "@src/modules/pantry/repository/pantryIngredient/PantryIngredient.repository";
import RecipeHelper from "../../repository/recipe/Recipe.HELPER";
import RecipeIngredientRepo from "../../repository/recipeIngredient/RecipeIngredient.repo";

const pantryIngredientHelper = new PantryIngredientHelper();
const pantryIngredientRepository = new PantryIngredientRepository();
const recipeHelper = new RecipeHelper();
const recipeIngredientRepo = new RecipeIngredientRepo();

class MakeARecipe {
  async execute(
    recipeId: number,
    userId: number,
    pantryId: number,
  ): Promise<MessageOnly> {
    const recipe = await recipeHelper.isRecipeAccessible(recipeId, userId);

    if (!recipe) throw new BadRequest("Essa receita não existe");
    const missing = [];
    const ingredients =
      await recipeIngredientRepo.getRecipeIngredients(recipeId);

    await Promise.all(
      ingredients.map(async (ingredient: RecipeIngredientsCreate) => {
        const userIngredients = await pantryIngredientHelper.findOneIngredient(
          ingredient.ingredientId,
          pantryId,
        );

        if (!userIngredients) {
          missing.push(ingredient);
          return;
        }

        if (
          userIngredients &&
          ingredient.quantity > userIngredients.dataValues.currentQuantity
        ) {
          const needs = ingredient.quantity - userIngredients.currentQuantity;
          ingredient.quantity = needs;
          missing.push(ingredient);
        }
      }),
    );

    if (missing.length > 0)
      throw new BadRequest("Você não consegue fazer essa receita!");

    await Promise.all(
      ingredients.map(async (ingredient: RecipeIngredientsCreate) => {
        const userIngredient = await pantryIngredientHelper.findOneIngredient(
          ingredient.ingredientId,
          pantryId,
        );

        await pantryIngredientRepository.addQuantity(
          userIngredient!,
          -ingredient.quantity,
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
    return { message: "Receita feita com sucesso! Bom apetite!" };
  }
}

export default MakeARecipe;
