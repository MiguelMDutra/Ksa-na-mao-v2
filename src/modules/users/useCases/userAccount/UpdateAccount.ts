import BadRequest from "@src/core/errors/BadRequest.error";
import Conflict from "@src/core/errors/Conflict.error";
import { UpdateData } from "@src/core/types/user/User.types";
import UserHelper from "../../repository/User.HELPER";
import UserRepo from "../../repository/User.repository";

const userHelper = new UserHelper();
const userRepo = new UserRepo();

class UpdateAccount {
  static async execute(data: UpdateData, userId: number): Promise<object> {
    if (
      data === undefined ||
      (!data.bio?.trim() && !data.name?.trim() && !data.username?.trim())
    ) {
      throw new BadRequest("Envie algum dado para editar!");
    }

    const user = (await userHelper.userAllNoSensitives(userId, [
      "userId",
      "name",
      "bio",
      "username",
    ])) as UpdateData;

    if (data.username && data.username !== user.username) {
      const usernameExists = await userHelper.usernameExists(data.username);

      if (usernameExists) {
        throw new Conflict("Esse username já está sendo usado.");
      }
    }

    const realData = {
      name: data.name ? data.name : user.name,
      bio: data.bio ? data.bio : user.bio,
      username: data.username ? data.username : user.username,
    };

    if (
      user.name === realData.name &&
      user.bio === realData.bio &&
      user.username === realData.username
    ) {
      throw new BadRequest(
        "Você precisa mandar algo diferente para ser atualizado.",
      );
    }

    await userRepo.updateAccount(userId, data);
    return { message: "Conta alterada com sucesso" };
  }
}

export default UpdateAccount;
