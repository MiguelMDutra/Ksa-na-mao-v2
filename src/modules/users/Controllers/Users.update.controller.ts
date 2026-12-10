import { NextFunction, Request, Response } from "express";
import UpdateAccount from "../useCases/userAccount/UpdateAccount";
import SendEmail from "../useCases/userAccount/SendEmail";
import ChangeEmailOrPasswordToken from "../useCases/userAccount/ChangeEmailOrPasswordToken";
import UpdatePassword from "../useCases/userAccount/UpdatePassword";
import DeactivateAccount from "../useCases/userAccount/DeactivateAccount";
import DeactivateAccountAsAdmin from "../useCases/userAccount/DeactivateAccountAdmin";

const updateAccount = new UpdateAccount();
const sendEmail = new SendEmail();
const changeEmailOrPasswordToken = new ChangeEmailOrPasswordToken();
const updatePassword = new UpdatePassword();
const deactivateAccount = new DeactivateAccount();
const deactivateAccountAsAdmin = new DeactivateAccountAsAdmin();

class UserUpdate {
  async updateBasics(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const updateData = req.body;
      const { userId } = req.user!;
      const response = await updateAccount.execute(updateData, userId);
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updatePassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const data = req.body;
      const { userId } = req.user!;
      const response = await updatePassword.execute(data, userId);
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async updateEmail(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    await this.sendEmail(req, res, next, "updateEmail");
  }

  async forgotPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    await this.sendEmail(req, res, next, "forgotPassword");
  }

  async sendEmail(
    req: Request,
    res: Response,
    next: NextFunction,
    type: string,
  ): Promise<void> {
    try {
      const { userId } = req.user!;
      const response = await sendEmail.execute(userId, type);
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  }

  async changeThroughToken(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { userId } = req.user!;
      const newData = req.body;
      const { token } = req.params;
      const tokenString = token as string;
      const response = await changeEmailOrPasswordToken.execute(
        userId,
        newData,
        tokenString,
      );
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deactivateAccount(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { userId } = req.user!;
      const { email } = req.body;
      const response = await deactivateAccount.execute(email, userId);
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  async deactivateAccountAsAdmin(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const { userId, role } = req.user!;
      const response = await deactivateAccountAsAdmin.execute(userId, role);
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
}

export default UserUpdate;
