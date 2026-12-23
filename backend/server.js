
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const [{ default: app }, { default: connectDB }, { default: connectMongoDB }] =
    await Promise.all([
    import("./src/app.js"),
    import("./src/config/db.js"),
    import("./src/config/mongo.js"),
  ]);

  await connectDB();       // Existing JSON database
  await connectMongoDB();  // MongoDB Atlas connection

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
