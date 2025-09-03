import express from "express";
import {
  addTCLinkController,
  addTicketImageController,
  getAdminDetails,
  getSettingDetails,
  login,
  register,
} from "../controllers/adminLogin.controller.js";
import { authenticateJWT } from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = express.Router();
router.post("/login", login);
router.post("/register", register);
router.post("/add_terms", authenticateJWT, addTCLinkController);
router.get("/getAdminDetail", authenticateJWT, getAdminDetails);
router.get("/getSettingDetail", getSettingDetails);
router.post(
  "/addAdminTicketImage",
  authenticateJWT,
  upload.single("ticket_image"),
  addTicketImageController
);

export default router;
