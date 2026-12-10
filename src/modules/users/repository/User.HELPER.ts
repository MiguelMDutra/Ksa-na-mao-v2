import {
  UserFindByEmail,
  UserFindByEmailPassword,
} from "@src/core/types/user/User.types";
import models from "@models";

const userModel = models.user;

class UserHelper {
  async userExists(userId: number): Promise<boolean> {
    return (await userModel.findByPk(userId)) !== null;
  }

  async findByEmail(email: string): Promise<UserFindByEmail | null> {
    const user = await userModel.findOne({
      where: { email },
      attributes: ["userId", "email"],
    });

    if (!user) return null;

    return {
      userId: user.userId,
      email: user.email,
    };
  }

  async findByEmailPassword(where: {
    userId?: number;
    email?: string;
  }): Promise<UserFindByEmailPassword | null> {
    const user = await userModel.findOne({
      where,
      attributes: ["password", "userId", "username", "email"],
    });

    if (user) return user.get({ plain: true }) as UserFindByEmailPassword;
    return null;
  }

  async usernameExists(username: string, scope?: string): Promise<boolean> {
    return (
      (await userModel.scope(scope).findOne({
        where: { username: username },
      })) !== null
    );
  }

  async userIdExists(userId: number): Promise<boolean> {
    return (await userModel.findOne({ where: { userId: userId } })) !== null;
  }

  async emailExists(email: string, scope?: string): Promise<boolean> {
    return (
      (await userModel.scope(scope).findOne({
        where: {
          email: email,
        },
      })) !== null
    );
  }
}

export default UserHelper;
