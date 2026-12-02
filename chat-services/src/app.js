
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import express from "express";
import chatRouter from "./routes/chat.routes.js";
import connectWithDB from "./config/database.js";




dotenv.config(); 
const app = express();
const PORT = 3003; 

app.use(express.json());
app.use(cookieParser());


app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "chat-service",
    status: "up",
  });
});


app.use("/api/v1/chat", chatRouter);

connectWithDB().then(()=>{
    app.listen(PORT, () => {
      console.log(`Chat service running successfully on port: ${PORT}`);
    });
}).catch((error)=>{
    console.error("Failed to connect with the database:", err);
    process.exit(1);
});