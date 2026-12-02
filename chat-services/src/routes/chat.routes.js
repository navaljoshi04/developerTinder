

import { Router } from "express";
import { sendMessageSchema,getMessagesSchema } from "../validators/chat.validators.js";
import { sendMessage, getMessages } from "../controllers/chat.controller.js";
import { verifyLoggedinUser } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

router.post("/:targetUserId/messages", verifyLoggedinUser,validate(sendMessageSchema),sendMessage);
router.get("/:targetUserId/messages",verifyLoggedinUser, validate(getMessagesSchema),getMessages);

export default router;