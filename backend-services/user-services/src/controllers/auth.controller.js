import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../model/user.model.js";

export const login = async (req, res) => {
  try {
    const { emailId , password } = req.body;
    if (!emailId || !password) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials !",
      });
    }

    const user = await User.findOne({emailId : emailId.toLowerCase().trim()});
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User don't exists !",
      });
    }

    const checkPass = await bcrypt.compare(password, user?.password);
    if (!checkPass) {
      return res.status(404).json({
        success: false,
        message: "Credentials do not match!",
      });
    }
    const token = jwt.sign(
      { userID: user?.id || user?._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Successfully logged in !",
      user: {
        id: user._id ?? user.id,
        firstName: user?.firstName,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: `Internal server error: ${error?.message}`,
    });
  }
};

export const signup = async (req, res) => {
  try {
    const { firstName, lastName, emailId, password, age, gender } = req.body;

    const existingUser = await User.findOne({emailId : emailId.toLowerCase().trim()});
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists!",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      emailId,
      password: hashedPassword,
      age,
      gender,
    });

    const savedUser = await user.save();
    const userObj = savedUser.toObject();
    delete userObj.password;

    return res.status(201).json({
      success: true,
      message: "Successfully signed up to DevTinder!",
      user: userObj,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "User already exists!",
      });
    }

    return res.status(500).json({
      success: false,
      message: `Failed to signup, internal server error: ${error?.message}`,
    });
  }
};


export const logout = async (req, res)=>{
  try {
    res.clearCookie("token",{
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    });

    return res.status(200).json({
      success: true,
      message: "successfully logged out ! "
    })
  } catch (error) {
    return res.status(500).json({
       success: false,
       message: "internal server error ! failed to logout"
    })
  }
}