export interface UserCreatedResponse {
  userId: number;
  username: string;
  role?: string;
  createdAt: Date;
}

export interface UserCreatedResponseHTTP {
  token: string;
  user: UserCreatedResponse;
}

export interface UserGetByIdResponse {
  userId: number;
  username: string;
  name: string;
  pfp: string;
  bio: string;
  createdAt: Date;
}

export interface UserGetResponseHTTP {
  message: string;
  user: UserGetByIdResponse;
}

export interface UserGetSearchResponse {
  userId: number;
  username: string;
  name: string;
  pfp: string;
}
