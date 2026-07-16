import config from "config";
import app from "./app";
import connect from "./utils/connect.util";
import log from "./utils/logger.util";

const port = config.get<number>("port");

app.listen(port, async () => {
  log.info(`Server running on ${port}`);
  await connect();
});
