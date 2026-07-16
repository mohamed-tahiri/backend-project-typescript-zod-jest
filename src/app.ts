import express from "express";
import deserializeUser from "./middleware/deserializeUser";
import routes from "./routes";

const app = express();

app.use(express.json());

routes(app);

export default app;
