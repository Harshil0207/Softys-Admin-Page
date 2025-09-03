import express from "express";
import {
  createUserController,
  getUserScoreController,
  getTotalUsersController,
  getUserListController,
  getUserDetails,
} from "../controllers/user.controller.js";
import upload from "../middlewares/upload.middleware.js";
import { authenticateJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", upload.single("ticket_photo"), createUserController);
router.get("/score/:user_id", getUserScoreController);
router.get("/countUser", authenticateJWT, getTotalUsersController);
router.get("/user-list/:status", authenticateJWT, getUserListController);
router.get("/details/:user_id", authenticateJWT, getUserDetails);


export default router;
