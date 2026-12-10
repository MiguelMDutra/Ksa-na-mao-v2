export interface CreatePantryResponse {
  name: string;
  created?: boolean;
  pantryId: number;
  createdAt: Date;
}

export interface PantryPostResponseHTTP {
  message: string;
  pantry: CreatePantryResponse;
}
