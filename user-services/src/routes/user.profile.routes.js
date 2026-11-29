

import { Router } from "express";
import { getMyProfile, updateMyProfile } from "../controllers/profile.controller.js";
import { verifyLoggedinUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { updateProfileSchema } from "../validators/profile.validator.js";



const router = Router();
router.get('/me',verifyLoggedinUser, getMyProfile);
router.post('/update',verifyLoggedinUser,validate(updateProfileSchema), updateMyProfile);


export default router; 
