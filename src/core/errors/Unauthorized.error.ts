import AppError from "./AppError.error";

class Unauthorized extends AppError {
  constructor(message?: string, details?: unknown) {
    super(
      message || "Você não está autenticado. Faça-o, por favor.",
      details,
      401,
    );
  }
}
export default Unauthorized;
