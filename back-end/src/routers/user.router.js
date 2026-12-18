import express from "express";
import {
  createAccount,
  login,
  logout,
  getMe,
  updateProfile,
} from "../controllers/user.controller.js";
import { protect } from "../middelwares/auth.middleware.js";

const userRouter = express.Router();

userRouter.post("/register", createAccount);
userRouter.post("/login", login);
userRouter.post("/logout", protect, logout);
userRouter.get("/me", protect, getMe);
userRouter.put("/me", protect, updateProfile);

export default userRouter;