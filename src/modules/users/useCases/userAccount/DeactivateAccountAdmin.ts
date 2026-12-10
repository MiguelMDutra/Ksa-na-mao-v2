import UserRepository from "../../repository/User.repository";
import UserHelper from "../../repository/User.HELPER";
import Forbidden from "@src/core/errors/Forbidden.error";
import { MessageOnly } from "@src/core/types/auxiliary-types/responses/messageOnly";
const userRepository = new UserRepository();
const userHelper = new UserHelper();

class DeactivateAccountAsAdmin {
  async execute(userId: number, role: string): Promise<MessageOnly> {
    const user = await userHelper.findByIdPassword(userId);

    if (role !== "admin" || user.role === "admin")
      throw new Forbidden(
        "Você precisa ser administrador para desativar contas, e não pode desativar a conta de outro administrador.",
      );

    const isDeleted = await userRepository.DeactivateAccount(userId);
    if (isDeleted) return { message: "Conta desativada com sucesso!" };
    return { message: "Não foi possível desativar a conta." };
  }
}

export default DeactivateAccountAsAdmin;
