import { Response } from "express";

class AppError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, details?: unknown, status = 500) {
    super(message);
    this.status = status;
    this.details = details;
  }

  response(res: Response): void {
    res.status(this.status).json({
      message: this.message,
      details: this.details,
    });
  }
}

export default AppError;
