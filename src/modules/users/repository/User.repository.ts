import models from "@models";
import {
  UserCreatedResponse,
  UserGetByIdResponse,
  UserGetSearchResponse,
} from "@src/core/types/user/user.responses";
import { UserCreate, UserUpdateDefault } from "@src/core/types/user/User.types";
import { Op, Transaction } from "sequelize";

const sequelize = models.sequelize;
const userModel = models.user;
const userChangeTokenModel = models.userChangeToken;

class UserRepository {
  async getUserSearch(username: string): Promise<UserGetSearchResponse[]> {
    const users = await userModel.findAll({
      where: { username: { [Op.like]: `%${username}%` } },
      attributes: ["userId", "username", "pfp", "name"],
    });

    return users;
  }

  async getUserById(userId: number): Promise<UserGetByIdResponse | null> {
    const user = await userModel.findByPk(userId, {
      attributes: ["userId", "username", "pfp", "name", "bio", "createdAt"],
    });

    if (!user) return null;

    return {
      userId: user.userId,
      username: user.username,
      pfp: user.pfp,
      name: user.name,
      bio: user.bio,
      createdAt: user.createdAt,
    };
  }

  async signUp(
    userData: UserCreate,
    t: Transaction,
  ): Promise<UserCreatedResponse | null> {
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

    if (created) {
      return {
        userId: user.userId,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
      };
    } else return null;
  }

  async updateAccount(
    userId: number,
    data: UserUpdateDefault,
  ): Promise<boolean> {
    const user = await userModel.findOne({ where: { userId } });

    user!.set(data);
    await user!.save();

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
  ): Promise<boolean> {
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

      return isUpdated[0] > 0;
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
