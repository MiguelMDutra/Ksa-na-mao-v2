import NotFound from "@src/core/errors/NotFound.error";
import Unauthorized from "@src/core/errors/Unauthorized.error";
import auth from "@src/core/jwt/auth";
import { UserCreate } from "@src/core/types/user/User.types";
import bcrypt from "bcrypt";
import BadRequest from "@src/core/errors/BadRequest.error";
import UserHelper from "../../repository/User.HELPER";
import UserRepository from "../../repository/User.repository";

const userHelper = new UserHelper();
const userRepository = new UserRepository();

class Login {
  async execute(userData: UserCreate): Promise<string> {
    if (!userData.email || !userData.password) {
      throw new BadRequest("Voce precisa do email e senha para fazer login");
    }

    if (!(await userHelper.emailExists(userData.email)))
      throw new NotFound("Não há nenhuma conta com esse email.");

    const user = await userHelper.findByEmailPassword({
      email: userData.email,
    });

    const match = await bcrypt.compare(userData.password, user.password);
    if (!match) throw new Unauthorized("Senha incorreta!");

    userRepository.getUserById(user.userId);

    const token = auth(user);

    return token;
  }
}

export default Login;
