import AppError from "./AppError.error";

class BadRequest extends AppError {
  constructor(message: string, details?: unknown) {
    super(
      message || "O servidor não sabe o que fazer com isso... desculpa.",
      details,
      400,
    );
  }
}

export default BadRequest;
