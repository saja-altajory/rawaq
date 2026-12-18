import express from "express";
import {
  getProviderHours,
  getMyHours,
  setMyHours,
  setDay,
  deleteDay,
} from "../controllers/workingHours.controller.js";
import { protect, authorize } from "../middelwares/auth.middleware.js";

const workingHoursRouter = express.Router();

workingHoursRouter.get("/mine", protect, authorize("provider"), getMyHours);
workingHoursRouter.put("/", protect, authorize("provider"), setMyHours);
workingHoursRouter.put("/day/:dayOfWeek", protect, authorize("provider"), setDay);
workingHoursRouter.delete("/day/:dayOfWeek", protect, authorize("provider"), deleteDay);
workingHoursRouter.get("/:providerId", getProviderHours);


export default workingHoursRouter;