import Forbidden from "@src/core/errors/Forbidden.error";
import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import { PantryIngredientUpdateAndGetResponse } from "@src/core/types/pantry/PantryIngredients/PantryIngredient.response";
import PantryIngredientRepository from "../../repository/pantryIngredient/PantryIngredient.repository";
import PantryHelper from "../../repository/pantry/Pantry.HELPER";
import { WhereOptions } from "sequelize";

const pantryIngredientRepository = new PantryIngredientRepository();
const pantryHelper = new PantryHelper();

class GetPantryIngredients {
  async execute(
    pantryId: number,
    userId: number,
    { offset, limit }: OffsetLimit,
    where: WhereOptions,
  ): Promise<PantryIngredientUpdateAndGetResponse[]> {
    if (!(await pantryHelper.isUserOwner(pantryId, userId))) {
      throw new Forbidden();
    }
    const ingredients = await pantryIngredientRepository.getPantryIngredients(
      {
        offset,
        limit,
      },
      where,
    );

    const response = ingredients.map((i) => i.toJSON());

    return response;
  }
}

export default GetPantryIngredients;
