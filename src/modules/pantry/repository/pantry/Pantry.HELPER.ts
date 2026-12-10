import { PantryModel } from "@src/core/types/pantry/pantries/Pantry.types";
import models from "@src/database/models";

const pantryModel = models.pantry;

class PantryHelper {
  async pantryExists(id: number): Promise<PantryModel | null> {
    return await pantryModel.findByPk(id);
  }

  async isUserOwner(id: number, userId: number): Promise<boolean> {
    const isOwner = await pantryModel.findOne({
      where: { pantryId: id, ownerId: userId },
    });
    return isOwner !== null;
  }

  async isDuplicated(userId: number, name: string): Promise<boolean> {
    const pantry = await pantryModel.findOne({
      where: {
        ownerId: userId,
        name: name,
      },
    });
    return pantry !== null;
  }

  async howMany(userId: number): Promise<number> {
    const { count } = await pantryModel.findAndCountAll({
      where: { ownerId: userId, deletedAt: null },
    });

    return count;
  }
}

export default PantryHelper;
