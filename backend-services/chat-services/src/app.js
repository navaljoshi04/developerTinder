
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import express from "express";
import chatRouter from "./routes/chat.routes.js";
import connectWithDB from "./config/database.js";
import http from "http"; 
import cors from "cors";
import { Server } from "socket.io";
import { initChatSocket } from "./sockets/chat.socket.js";


dotenv.config(); 

const app = express();
const httpServer = http.createServer(app);
const PORT = 3003; 


const io = new Server(httpServer, {
     cors:{
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true 
     }
})

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173", 
    credentials: true,
  })
);


app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "chat-service",
    status: "up",
  });
});


app.use("/api/v1/chat", chatRouter);
initChatSocket(io);

connectWithDB()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Chat service (HTTP + Socket.IO) running on port: ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to connect with the database:", error);
    process.exit(1);
  });