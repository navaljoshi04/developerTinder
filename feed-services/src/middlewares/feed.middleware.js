
import jwt from "jsonwebtoken";
import User from "../../../user-services/src/model/user.model.js";

export const verifyLoggedInUser = async (req , res , next )=>{
  try {
     const token = req.cookies?.token;
     if(!token){
        return res.status(401).json({
             success : false,
             message : "unauthorized access, please login!"
        });
     }

     const decoded = jwt.verify(token, process.env.JWT_SECRET);
     if(!decoded?.userID){
        return res.status(401).json({
             success : false,
             message : 'failed to authorized, please try again !'
        });
     }
     const user = await User.findById(decoded?.userID).select("-password");
     if(!user){
        return res.status(401).json({
             success : false,
             message : "user not found or no longer exists !"
        });
     }
     req.user = user; 
     next()
  } catch (error) {
    return res.status(401).json({
        success : false, 
        message : "Expired or invalid token !"
    })
  }
}