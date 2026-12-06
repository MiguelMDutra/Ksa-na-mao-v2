import UserRepository from "../../repository/User.repository";
import UserHelper from "../../repository/User.HELPER";
import Forbidden from "@src/core/errors/Forbidden.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
const userRepository = new UserRepository();
const userHelper = new UserHelper();

class DeactivateAccount {
  static async execute(email: string, userId: number): Promise<MessageOnly> {
    const user = await userHelper.findByIdPassword(userId);

    if (user.email === email) {
      const isDeleted = await userRepository.DeactivateAccount(userId);
      if (isDeleted) return { message: "Conta desativada com sucesso!" };
      return { message: "Algum erro aconteceu na criação da conta." };
    }

    throw new Forbidden("O e-mail informado não corresponde à sua conta.");
  }
}

export default DeactivateAccount;
