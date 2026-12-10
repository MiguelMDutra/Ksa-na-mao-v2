import { OffsetLimit } from "@src/core/types/auxiliary-types/options/pagination.types";
import {
  PreparationRecordGet,
  PreparationRecordsModel,
  PreparationRecordsUpdate,
} from "@src/core/types/recipe/preparationRecords/PreparationRecords.types";
import models from "@src/database/models";
import { WhereOptions } from "sequelize";

const preparationRecordsModel = models.preparationRecords;
const recipeModel = models.recipe;
const userModel = models.user;

class PreparationRecordsRepository {
  async getPreparationRecords(
    offsetLimit: OffsetLimit,
    where: WhereOptions,
  ): Promise<PreparationRecordGet[]> {
    const response = await preparationRecordsModel.findAll({
      where,
      limit: offsetLimit.limit,
      offset: offsetLimit.offset,
      include: [
        {
          model: recipeModel,
          as: "recipe",
          attributes: ["title", "category"],
          include: [
            {
              model: userModel,
              as: "user",
              attributes: ["userId", "username", "name", "pfp "],
            },
          ],
        },
      ],
    });

    return response.map((r) => r.toJSON());
  }

  async getPreparationRecordsById(
    recipeId: number,
    userId: number,
  ): Promise<PreparationRecordGet | null | undefined> {
    return (
      await preparationRecordsModel.findOne({
        where: { recipeId, userId },
        include: [
          {
            model: recipeModel,
            as: "recipe",
            attributes: ["title", "category"],
            include: [
              {
                model: userModel,
                as: "user",
                attributes: ["userId", "username", "name", "pfp "],
              },
            ],
          },
        ],
      })
    )?.toJSON();
  }

  async createPreparationRecord(
    servings: number,
    userId: number,
    recipeId: number,
  ): Promise<PreparationRecordsModel> {
    return await preparationRecordsModel.create({ servings, userId, recipeId });
  }

  async updatePreparationRecord(
    data: PreparationRecordsUpdate,
    userId: number,
    recipeId: number,
  ): Promise<number> {
    const [affectedCount] = await preparationRecordsModel.update(data, {
      where: { userId, recipeId },
    });

    return affectedCount;
  }

  async deletePreparationRecord(
    userId: number,
    recipeId: number,
  ): Promise<number> {
    return await preparationRecordsModel.destroy({
      where: { userId, recipeId },
    });
  }
}

export default PreparationRecordsRepository;
