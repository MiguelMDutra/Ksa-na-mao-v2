import { generateToken } from "../helper/generateToken";
import UserChangeTokenRepository from "../repository/UserChangeToken.repository";
const userChangeTokenRepository = new UserChangeTokenRepository();

class UserChangeToken {
  async execute(userId: number, resetEmail: string): Promise<string> {
    let token;
    do {
      token = generateToken();
    } while (await userChangeTokenRepository.tokenExists(token));

    const generetedToken = await userChangeTokenRepository.createToken(
      userId,
      token,
      resetEmail,
    );

    return generetedToken;
  }
}

export default UserChangeToken;
