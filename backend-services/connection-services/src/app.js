import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import { connectWithDB } from "./config/database.js";
import connectionRoutes from "./routes/connection.routes.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT =  3001;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
   origin:"http://localhost:5173",
   credentials:true
}));

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Dev Tinder connection service is running" });
});

app.use("/api/v1/connections", connectionRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error in connection-service:", err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

const startConnectionService = async () => {
  try {
    await connectWithDB();
    console.log("Successfully connected with the database!");
    app.listen(PORT, () => {
      console.log(`Connection service running successfully on port: ${PORT}`);
    });
  } catch (error) {
    console.error("Error while connecting with the database!", error);
    process.exit(1);
  }
};

startConnectionService();