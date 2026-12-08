import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import feedRouter from "./routes/feed.route.js";
import { connectWithDB } from "./config/database.js";
import cors from "cors";

const app = express();
const PORT = process.env.FEED_SERVICE_PORT || 3002;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
   origin:"http://localhost:5173",
   credentials:true
}));

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "feed-service",
    status: "up",
  });
});

app.use("/api/v1/feed", feedRouter);
connectWithDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Feed service running successfully on port: ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect with the database:", err);
    process.exit(1);
  });