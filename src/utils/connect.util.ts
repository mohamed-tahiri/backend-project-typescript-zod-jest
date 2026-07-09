import mongoose from "mongoose";
import config from "config";
import log from "./logger.util";

async function connect() {
  const dbUri = config.get<string>("db.url");

  try {
    await mongoose.connect(dbUri);
    log.info("Connected to DB");
  } catch (error) {
    log.error("Could not connect to db ");
    process.exit(1);
  }
}

export default connect;
