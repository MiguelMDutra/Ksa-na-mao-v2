import BadRequest from "@src/core/errors/BadRequest.error";
import Conflict from "@src/core/errors/Conflict.error";
import { UserGetResponseHTTP } from "@src/core/types/user/user.responses";
import { UserUpdateDefault } from "@src/core/types/user/User.types";
import UserHelper from "../../repository/User.HELPER";
import UserRepository from "../../repository/User.repository";

const userHelper = new UserHelper();
const userRepository = new UserRepository();

class UpdateAccount {
  async execute(
    data: UserUpdateDefault,
    userId: number,
  ): Promise<UserGetResponseHTTP> {
    if (
      data === undefined ||
      (!data.bio?.trim() && !data.name?.trim() && !data.username?.trim())
    ) {
      throw new BadRequest("Envie algum dado para editar!");
    }

    const user = (await userRepository.getUserById(
      userId,
    )) as UserUpdateDefault;

    const realData = {
      name: data.name ? data.name : user.name,
      bio: data.bio ? data.bio : user.bio,
      username: data.username ? data.username : user.username,
    };

    if (realData.username !== user.username) {
      const usernameExists = await userHelper.usernameExists(data.username);

      if (usernameExists)
        throw new Conflict("Esse username já está sendo usado.");
    }

    if (
      user.name === realData.name &&
      user.bio === realData.bio &&
      user.username === realData.username
    ) {
      throw new BadRequest(
        "Você precisa mandar algo diferente para ser atualizado.",
      );
    }

    await userRepository.updateAccount(userId, data);

    const updatedUser = await userRepository.getUserById(userId);
    return { message: "Conta alterada com sucesso", user: updatedUser! };
  }
}

export default UpdateAccount;
