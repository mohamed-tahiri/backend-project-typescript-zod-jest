import { Express, Request, Response } from "express";

function healthRoutes(app: Express) {
  app.get("/health", (req: Request, res: Response) => {
    res.status(200).json({ status: "OK" });
  });
}

export default healthRoutes;
