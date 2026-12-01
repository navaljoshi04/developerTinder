
import {Router} from "express";
import { validate } from "../middlewares/validate.middleware.js";
import { connectSchema,reviewSchema,paginationQuerySchema } from "../validators/connection.validators.js";
import { connect, getMatches, getRecievedRequests, review } from "../controllers/connection.controller.js";
import { verifyLoggedinUser } from "../middlewares/auth.middleware.js";


const router = Router();
router.post("/send/:status/:toUserId", validate(connectSchema), verifyLoggedinUser, connect);
router.post("/review/:status/:requestID", validate(reviewSchema), verifyLoggedinUser, review);
router.get("/matches", validate(paginationQuerySchema),verifyLoggedinUser, getMatches),
router.get("/requests/recieved",validate(paginationQuerySchema),verifyLoggedinUser,  getRecievedRequests);


export default router; 