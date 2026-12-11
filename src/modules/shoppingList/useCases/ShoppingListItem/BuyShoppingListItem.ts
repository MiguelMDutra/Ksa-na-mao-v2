import Forbidden from "@src/core/errors/Forbidden.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import { ListItemBuy } from "@src/core/types/shoppingList/ShoppingListItem.types";
import {
  PantryIngredientCreate,
  PantryIngredientModel,
} from "@src/core/types/pantry/PantryIngredients/PantryIngredient.types";
import PantryUserRepository from "@src/modules/pantry/repository/pantryUser/PantryUser.repository";
import CreatePantryIngredient from "@src/modules/pantry/useCases/pantryIngredient/CreatePantryIngredient";
import ShoppingListItemRepository from "../../repository/ShoppingListItem/ShoppingListItem.repository";
import IngredientHelper from "@src/modules/ingredient/repository/ingredients/Ingredients.HELPER";
import NormalizeUnitAndQuantity from "@src/modules/ingredient/useCases/units/NormalizeUnit";
import UnitRepository from "@src/modules/ingredient/repository/units/Unit.repository";
import models from "@src/database/models";

const pantryUserRepository = new PantryUserRepository();
const createPantryIngredient = new CreatePantryIngredient();
const shoppingListItemRepository = new ShoppingListItemRepository();
const normalizeUnit = new NormalizeUnitAndQuantity();
const ingredientHelper = new IngredientHelper();
const unitRepository = new UnitRepository();
const sequelize = models.sequelize;

class BuyShoppingListItem {
  async execute(
    data: ListItemBuy[],
    pantryId: number,
    userId: number,
  ): Promise<PantryIngredientModel[]> {
    if (!data || data.length === 0) {
      throw new BadRequest("Selecione pelo menos um ingrediente.");
    }

    if (!(await pantryUserRepository.isUserInPantry(userId, pantryId))) {
      throw new Forbidden("Você não pode ver essa lista de compras!");
    }

    return sequelize.transaction(async (t) => {
      await Promise.all(
        data.map((ingredient) =>
          shoppingListItemRepository.deleteShoppingListItem(
            ingredient.ingredientId,
            pantryId,
            t,
          ),
        ),
      );

      const pantryData: PantryIngredientCreate[] = await Promise.all(
        data.map(async (ingredient) => {
          await ingredientHelper.getAccessibleIngredient(
            ingredient.ingredientId,
            userId,
          );

          if (!(await unitRepository.getUnits({ unitId: ingredient.unitId })))
            throw new BadRequest("Essa unidade não está cadastrada!");

          if (ingredient.quantity <= 0)
            throw new BadRequest("A quantidade deve ser maior que zero!");

          const [quantity, unitId] = await normalizeUnit.execute(
            ingredient.unitId,
            ingredient.ingredientId,
            ingredient.amount * ingredient.quantity,
          );

          return {
            ingredientId: ingredient.ingredientId,
            currentQuantity: quantity,
            unitId: unitId,
            minimumQuantity: ingredient.minimumQuantity ?? 0,
            expirationDate: ingredient.expirationDate,
          };
        }),
      );

      return createPantryIngredient.execute(pantryId, pantryData, userId, t);
    });
  }
}

export default BuyShoppingListItem;
