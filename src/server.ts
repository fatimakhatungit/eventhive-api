import app from "./app";
import config from "./config/db";

const main = async () => {
  try {
  

    app.listen(config.port, () => {
      console.log(`EventHive API is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

main();