import jwt from "jsonwebtoken";
import User from "../../../user-services/src/model/user.model.js";

export const verifyLoggedinUser = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
    }
    const decoded  = jwt.verify(token, process.env.JWT_SECRET);
    if(!decoded?.userID){
        return res.status(401).json({
        success: false,
        message: "Invalid token payload.",
      });
    }
    const user = await User.findById(decoded?.userID).select("-password");
    if(!user){
        return res.status(401).json({
        success: false,
        message: "User not found or no longer active.",
      });
    }

    req.user = user; 
    next(); 

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
