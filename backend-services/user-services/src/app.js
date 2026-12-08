
import dotenv from "dotenv";
import express from "express";
import cookieParser from "cookie-parser";
import { connectWithDB } from "./config/database.js";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import profileRoutes from "./routes/user.profile.routes.js";


dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000; 

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173", 
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Dev Tinder backend is running" });
});


//Routes sections : 

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/profile", profileRoutes);


const startConnection = async () => {
  try {
    await connectWithDB();
    console.log("successfully connected with the database !");
    app.listen(PORT, () => {
      console.log(`user sevices running successfully on port : ${PORT}`);
    });
  } catch (error) {
    console.log("Error while connecting with the database !", error);
  }
};

startConnection();

