import { Request, Response, NextFunction } from "express";

const requireUser = (req: Request, res: Response, next: NextFunction) => {
  if (!res.locals.user) {
    return res.status(403).json({ error: "User not authenticated" });
  }

  return next();
};

export default requireUser;
