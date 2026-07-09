import express from "express";
import config from "config";
import connect from "./utils/connect.util";
import log from "./utils/logger.util";
import routes from "./routes";
import deserializeUser from "./middleware/deserializeUser";

const port = config.get<number>("port");

console.log(port);

const app = express();
app.use(express.json());
app.use(deserializeUser);

app.listen(port, async () => {
  log.info(`App is running on port ${port}`);
  await connect();

  routes(app);
});
