
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const [
    { default: app },
    { default: connectDB },
    { default: connectMongoDB },
    { ensureDemoAccount },
  ] = await Promise.all([
    import("./src/app.js"),
    import("./src/config/db.js"),
    import("./src/config/mongo.js"),
    import("./src/services/demoAuthService.js"),
  ]);

  await connectDB();       // Existing JSON database
  await connectMongoDB();  // MongoDB Atlas connection
  await ensureDemoAccount();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
