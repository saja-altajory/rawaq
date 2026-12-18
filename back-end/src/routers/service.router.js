import express from "express";
import {
  getServices,
  getServiceById,
  getMyServices,
  createService,
  updateService,
  setServiceStatus,
} from "../controllers/sevice.controller.js";
import { protect, authorize } from "../middelwares/auth.middleware.js";

const serviceRouter = express.Router();

serviceRouter.get("/", getServices);

serviceRouter.get("/mine", protect, authorize("provider"), getMyServices);
serviceRouter.post("/", protect, authorize("provider"), createService);
serviceRouter.put("/:id", protect, authorize("provider"), updateService);
serviceRouter.patch("/:id/status", protect, authorize("provider"), setServiceStatus);

serviceRouter.get("/:id", getServiceById);

export default serviceRouter;