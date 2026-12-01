

import User from "../model/user.model.js";


const ALLOWED_PROFILE_FIELDS= [
  "firstName",
  "lastName",
  "age",
  "gender",
  "photoUrl",
  "headline",
  "about",
  "skills",
  "experienceYears",
  "lookingFor",
  "githubUrl",
  "linkedinUrl",
  "portfolioUrl",
  "location",
  "openToCollab",
];

export const getMyProfile= async(req , res)=>{
    try {
        const user = req.user; 
        if(!user){
            return res.status(404).json({
                 success: false,
                 message : "Profile not found !"
            });
        }
        const isProfileComplete = Boolean(user.firstName && Array.isArray(user.skills) && user.skills.length >0 && (user.headline) && (user.about) && (user.githubUrl) && (user.linkedinUrl));
        return res.status(200).json({
             success:true,
             profile:{ 
                ...user.toObject(),
                isProfileComplete
             }
        });
    } catch (error) {
        return res.status(500).json({
             success:false,
             error:`Internal server error while fetching the profile : ${error}`
        })
    }
}


export const updateMyProfile= async(req, res)=>{
  try {
      if(!req.user?._id){
        return res.status(401).json({
            success: false,
            message:"unauthorized access !"
        })
    };
    const updates= {};

    for(const fields of ALLOWED_PROFILE_FIELDS){
        if(req.body[fields] !== undefined){
            updates[fields] = req.body[fields];
        }
    };

    if(Object.keys(updates).length === 0){
        return res.status(400).json({
            success: false,
            message:"please provide atleast one field to update !"
        });
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, {$set : updates}, {new:true, runValidators: true}).select("-password");
    if(!updatedUser){
        return res.status(404).json({
            success: false, 
            message: 'user does not exists !'
        })
    };
    return res.status(201).json({
        success: true,
        message: 'profile updated successfully !',
        profile: updatedUser
    });
  } catch (error) {
    return res.status(500).json({
        success: false,
        message: 'internal server error while updating profile'
    })
  }
}
