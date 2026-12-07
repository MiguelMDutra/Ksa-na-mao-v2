import AppError from "./AppError.error";

class Conflict extends AppError {
  constructor(message?: string, details?: unknown) {
    super(
      message ||
        "Algum elemento seu já tem esse nome ou causou algum outro conflito.",
      details,
      409,
    );
  }
}
export default Conflict;
