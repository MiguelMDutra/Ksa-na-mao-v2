import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import NotFound from "@src/core/errors/NotFound.error";
import {
  ListItemUpdate,
  ShoppingListItemModel,
} from "@src/core/types/shoppingList/ShoppingListItem.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import UnitRepository from "@src/modules/ingredient/repository/units/Unit.repository";
import NormalizeUnitAndQuantity from "@src/modules/ingredient/useCases/units/NormalizeUnit";
import models from "@src/database/models";

const pantryUserRepository = new PantryUserRepository();
const shoppingListItemRepository = new ShoppingListItemRepository();
const ingredientHelper = new IngredientHelper();
const unitRepository = new UnitRepository();
const normalizeUnitAndQuantity = new NormalizeUnitAndQuantity();
const sequelize = models.sequelize;

class UpdateShoppingListItem {
  async execute(
    data: ListItemUpdate[],
    pantryId: number,
    userId: number,
  ): Promise<ShoppingListItemModel[]> {
    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não pode ver essa lista de compras!");
    }

    const missing = [] as string[];
    await Promise.all(
      data.map(async (ingredient) => {
        const response = await shoppingListItemRepository.getShoppingListItem(
          pantryId,
          ingredient.ingredientId,
        );

        const ingredientResponse =
          await ingredientHelper.getAccessibleIngredient(
            ingredient.ingredientId,
            userId,
          );

        if (!response) {
          missing.push(ingredientResponse.name);
        }
      }),
    );

    if (missing.length > 0) {
      throw new NotFound(
        "Alguns ingredientes não foram encontrados na lista de compras.",
        { missingIngredients: missing },
      );
    }

    const items: ShoppingListItemModel[] = await sequelize.transaction(
      async (t): Promise<ShoppingListItemModel[]> => {
        const result: ShoppingListItemModel[] = await Promise.all(
          data.map(async (ingredient): Promise<ShoppingListItemModel> => {
            await ingredientHelper.getAccessibleIngredient(
              ingredient.ingredientId,
              userId,
            );

            if (!(await unitRepository.getUnits({ unitId: ingredient.unitId })))
              throw new BadRequest("Essa unidade não está cadastrada!");

            if (!ingredient.quantity || ingredient.quantity <= 0)
              throw new BadRequest("A quantidade deve ser maior que zero!");

            const [amount, unitId] = await normalizeUnitAndQuantity.execute(
              ingredient.unitId,
              ingredient.ingredientId,
              (ingredient.amount ?? 1) * ingredient.quantity,
            );

            const normalizedIngredient = {
              amount,
              unitId,
              ingredientId: ingredient.ingredientId,
            };

            await shoppingListItemRepository.updateShoppingListItem(
              normalizedIngredient,
              pantryId,
              t,
            );

            const updatedItem =
              await shoppingListItemRepository.getShoppingListItem(
                pantryId,
                ingredient.ingredientId,
                t,
              );

            if (!updatedItem) {
              throw new NotFound("Ingrediente não encontrado.");
            }

            return updatedItem;
          }),
        );

        return result;
      },
    );

    return items;
  }
}

export default UpdateShoppingListItem;
