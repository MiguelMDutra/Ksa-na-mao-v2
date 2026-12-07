import AppError from "./AppError.error";

class Forbidden extends AppError {
  constructor(message?: string, details?: unknown) {
    super(message || "Você não tem permissão para está ação!", details, 403);
  }
}
export default Forbidden;
