import { Router } from "express";
import { feed } from "../controller/feed.controller.js";
import { verifyLoggedInUser } from "../middlewares/feed.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { feedQuerySchema } from "../validators/feed.validators.js";

const router = Router();

router.get("/", verifyLoggedInUser, validate(feedQuerySchema), feed);

export default router;