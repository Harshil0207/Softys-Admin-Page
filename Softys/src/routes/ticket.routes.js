import express from "express";
import {
  createTicketController,
  updateTicketStatusController,
  updatePrizeController,
} from "../controllers/ticket.controller.js";
import upload from "../middlewares/upload.middleware.js";
import { authenticateJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", upload.single("ticket_photo"), createTicketController);
router.put("/ticketStatus", authenticateJWT, updateTicketStatusController);
router.put("/prize/:ticket_id", updatePrizeController);

export default router;
