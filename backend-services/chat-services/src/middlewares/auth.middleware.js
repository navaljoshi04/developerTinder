import jwt from "jsonwebtoken";
import User from "../../../user-services/src/model/user.model.js";

export const verifyLoggedinUser = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "unauthorized access, please try again !",
      });
    }
    console.log("1", token);
    console.log(process.env.JWT_SECRET);
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    if (!decoded?.userID) {
      return res.status(403).json({
        success: false,
        message: "not have the access please try again !",
      });
    }

    const user = await User.findById(decoded.userID).select("-password");
    console.log("2", user);
    if (!user) {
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
      message: "Invalid or expired token !",
    });
  }
};
