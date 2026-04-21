import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { errorResponse } from "../utils/apiResponse";

/**
 * Express middleware that validates `req.body` against a Zod schema.
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res
        .status(400)
        .json(errorResponse("Validation failed", result.error.flatten()));
      return;
    }
    req.body = result.data;
    next();
  };
}
