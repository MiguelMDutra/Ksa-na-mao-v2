import BadRequest from "@src/core/errors/BadRequest.error";
import Forbidden from "@src/core/errors/Forbidden.error";
import Conflict from "@src/core/errors/Conflict.error";
import bcrypt from "bcrypt";
import { UserUpdatePassword } from "@src/core/types/user/User.types";
import UserRepository from "../../repository/User.repository";
import UserHelper from "../../repository/User.HELPER";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";

const userRepository = new UserRepository();
const userHelper = new UserHelper();

class UpdatePassword {
  async execute(
    data: UserUpdatePassword,
    userId: number,
  ): Promise<MessageOnly> {
    if (
      !data ||
      typeof data.password !== "string" ||
      !data.password ||
      typeof data.newPassword !== "string" ||
      !data.newPassword
    ) {
      throw new BadRequest("Informe a senha atual e a nova senha.");
    }
    const user = await userHelper.findByEmailPassword({ userId });

    const isTheSamePassword = await bcrypt.compare(
      data.newPassword,
      user.password,
    );

    if (isTheSamePassword)
      throw new Conflict("A senha é exatamente igual a sua original.");

    const isApproved = await bcrypt.compare(data.password, user.password);
    if (!isApproved) throw new Forbidden("Senha incorreta!");

    await userRepository.updatePassword(data.newPassword, userId);

    return { message: "Conta atualizada com sucesso!" };
  }
}

export default UpdatePassword;
