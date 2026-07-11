import app from "./app/app.js";
import { environment } from "./app/config/environment.js";
import { connectDatabase } from "./app/config/database.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    app.listen(environment.port, () => {
      console.log(`🚀 Server running on http://localhost:${environment.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
