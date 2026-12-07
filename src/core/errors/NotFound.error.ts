import AppError from "./AppError.error";

class NotFound extends AppError {
  constructor(message: string, details?: unknown) {
    super(message || "Recurso não encontrado", details, 404);
  }
}

export default NotFound;
