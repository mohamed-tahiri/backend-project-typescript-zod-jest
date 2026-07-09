import { Request, Response, NextFunction } from "express";
import { ZodError, ZodObject, ZodRawShape } from "zod";

const validate =
  (schema: ZodObject<ZodRawShape>) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // .issues contient le tableau d'erreurs brut mais propre
        return res.status(400).json({
          errors: error.issues,
        });
      }
      return res.status(500).json({ message: "Internal server error" });
    }
  };

export default validate;
