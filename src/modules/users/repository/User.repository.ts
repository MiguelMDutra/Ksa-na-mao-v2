import models from "@models";
import NotFound from "@src/core/errors/NotFound.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
import {
  SignUpData,
  UserBasics,
  UserUpdate,
} from "@src/core/types/user/User.types";
import PantryRepository from "@src/modules/pantry/repository/pantry/Pantry.repository";

const pantryRepository = new PantryRepository();
const sequelize = models.sequelize;
const userModel = models.user;
const userChangeTokenModel = models.userChangeToken;

class UserRepository {
  async signUp(userData: SignUpData): Promise<UserBasics | null> {
    return await sequelize.transaction(async (t) => {
      const [user, created] = await userModel.findOrCreate({
        where: {
          email: userData.email,
        },
        defaults: {
          email: userData.email,
          password: userData.password,
          username: userData.username,
          role: userData.role,
        },
        transaction: t,
      });

      const data = {
        ownerId: user.userId,
        name: "Primeiro estoque!",
      };

      await pantryRepository.createPantry(data, t);

      if (created) {
        return {
          userId: user.userId,
          email: user.email,
          role: user.role,
        };
      } else return null;
    });
  }

  async updateAccount(userId: number, data: UserUpdate): Promise<boolean> {
    const user = await userModel.findOne({ where: { userId } });

    if (!user) {
      throw new NotFound("Usuário não encontrado");
    }

    user.set(data);
    await user.save();

    return true;
  }

  async updatePassword(newPassword: string, userId: number): Promise<void> {
    await userModel.update(
      { password: newPassword },
      {
        where: { userId: userId },
        individualHooks: true,
      },
    );
  }

  async wasteToken(
    updateData: { email?: string; password?: string },
    userId: number,
    tokenId: number,
  ): Promise<MessageOnly | null> {
    return await sequelize.transaction(async (t) => {
      await userModel.update(updateData, {
        where: { userId: userId },
        transaction: t,
        individualHooks: true,
      });

      const isUpdated = await userChangeTokenModel.update(
        { used: true },
        {
          where: { id: tokenId },
          transaction: t,
        },
      );

      if (isUpdated[0] > 0)
        return {
          message: "Conta atualizada com sucesso!",
        };
      else return null;
    });
  }

  async DeactivateAccount(userId: number): Promise<boolean> {
    const rowsDeleted = await userModel.destroy({
      where: { userId: userId },
    });
    if (rowsDeleted > 0) return true;
    return false;
  }
}

export default UserRepository;
