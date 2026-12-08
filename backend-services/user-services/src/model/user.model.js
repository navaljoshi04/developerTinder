
import mongoose from "mongoose"

const {Schema} = mongoose;

const userSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    emailId: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      min: 18,
    },
    gender: {
      type: String,
      enum: {
        values: ["male", "female", "other"],
        message: "{VALUE} is not supported",
      },
    },
    photoUrl: {
      type: String,
      trim: true,
      default: "https://geographyandyou.com/images/user-profile.png",
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    about: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    skills: {
      type: [String],
      default: [],
    },
    experienceYears: {
      type: Number,
      min: 0,
      default: 0,
    },
    lookingFor: {
      type: [String],
      enum: {
        values: [
          "co-founder",
          "hackathon-partner",
          "pair-programming",
          "networking",
          "mentorship",
        ],
        message: "{VALUE} is not a valid collaboration goal",
      },
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
    },
    linkedinUrl: {
      type: String,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    openToCollab: {
      type: Boolean,
      default: true,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const User= mongoose.model("User", userSchema);
export default User; 
