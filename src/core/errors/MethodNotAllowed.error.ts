import AppError from "./AppError.error";

class MethodNotAllowed extends AppError {
  constructor(message?: string, details?: unknown) {
    super(
      message || "Esse recurso não aceita esse tipo de ação.",
      details,
      405,
    );
  }
}
export default MethodNotAllowed;
