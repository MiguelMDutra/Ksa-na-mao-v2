import { PantryModel } from "@src/core/types/pantry/pantries/Pantry.types";
import PantryRepository from "../../repository/pantry/Pantry.repository";

const pantryRepository = new PantryRepository();

class GetMyPantries {
  async getMyPantries(
    userId: number,
    offset: number,
    limit: number,
  ): Promise<PantryModel[]> {
    const response = await pantryRepository.getMyPantries(
      userId,
      offset,
      limit,
    );
    return response;
  }
}

export default GetMyPantries;
