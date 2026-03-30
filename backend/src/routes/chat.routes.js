import { Router } from "express";
import { handleChatRequest } from "../controllers/chat.controller.js";

const router = Router();

router.post("/", handleChatRequest);

export default router;
