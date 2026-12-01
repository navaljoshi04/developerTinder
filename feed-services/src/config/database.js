
import mongoose from "mongoose";

export const connectWithDB= async()=>{
    try {
        await mongoose.connect('mongodb://localhost:27017/developerTinder');
    } catch (error) {
        console.log("failed to connect with the database : ",error.message);
    }
};

