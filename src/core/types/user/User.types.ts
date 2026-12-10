import {
  Model,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

export class UserModel extends Model<
  InferAttributes<UserModel>,
  InferCreationAttributes<UserModel>
> {
  declare userId: number;
  declare username: string;
  declare email: string;
  declare password: string;
  declare pfp: CreationOptional<string>;
  declare name: string;
  declare bio: CreationOptional<string>;
  declare role: string;
  declare createdAt: Date;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date>;
  declare passwordUpdatedAt: CreationOptional<Date>;
  declare emailUpdatedAt: CreationOptional<Date>;
  declare usernameUpdatedAt: CreationOptional<Date>;
}

export interface UserCreate {
  username?: string;
  email: string;
  password: string;
  role?: string;
}

export interface UserUpdateDefault {
  bio?: string;
  name: string;
  username: string;
}

export interface UserUpdatePasswordWithEmail {
  newPassword: string;
  password: string;
  email: string;
}

export interface UserUpdatePassword {
  newPassword: string;
  password: string;
}

export interface UserUpdatePasswordOrEmail {
  password: string;
  email: string;
}

export interface UserFindByEmailPassword {
  password: string;
  userId: number;
  username: string;
  email: string;
}

export interface UserFindByEmail {
  email: string;
  userId: number;
}
