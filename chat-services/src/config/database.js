

import mongoose from "mongoose"

const connectWithDB = async(req, res)=>{
     try {
        await mongoose.connect("mongodb://localhost:27017/developerTinder");
     } catch (error) {
        console.log("failed to connect with the DB !", error.message);
     }
};

export default connectWithDB;