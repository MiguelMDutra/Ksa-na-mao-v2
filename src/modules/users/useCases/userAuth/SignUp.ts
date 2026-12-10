import Conflict from "@src/core/errors/Conflict.error";
import BadRequest from "@src/core/errors/BadRequest.error";
import auth from "@src/core/jwt/auth";
import { UserCreate } from "@src/core/types/user/User.types";
import { UserCreatedResponseHTTP } from "@src/core/types/user/user.responses";
import CreatePantry from "@src/modules/pantry/useCases/pantry/CreatePantry";
import UserRepo from "@modules/users/repository/User.repository";
import UserHelper from "../../repository/User.HELPER";
import models from "@src/database/models";

const createPantry = new CreatePantry();
const userRepo = new UserRepo();
const userHelper = new UserHelper();
const sequelize = models.sequelize;

class SignUp {
  async execute(userData: UserCreate): Promise<UserCreatedResponseHTTP> {
    if (!userData.email || !userData.password || !userData.username) {
      throw new BadRequest("Algum dado está faltando.");
    }

    if (await userHelper.usernameExists(userData.username, "all"))
      throw new Conflict("Esse username já está sendo usado.");

    if (await userHelper.emailExists(userData.email, "all"))
      throw new Conflict("Esse email já está sendo usado.");

    return await sequelize.transaction(async (t) => {
      const user = await userRepo.signUp(userData, t);

      if (!user) throw new Conflict("O seu email já esta sendo usado.");

      const data = {
        ownerId: user.userId,
        name: "Primeiro estoque!",
      };
      await createPantry.execute(data, t);

      const token = auth(user);

      return { token: token, user: user };
    });
  }
}

export default SignUp;
