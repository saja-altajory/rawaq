import express from "express";
import {
  getAvailableSlots,
  bookAppointment,
  getMyAppointments,
  getProviderAppointments,
  getAppointmentById,
  cancelAppointment,
  changeStatus,
} from "../controllers/appointment.controller.js";
import { protect, authorize } from "../middelwares/auth.middleware.js";

const appointmentRouter = express.Router();

appointmentRouter.get("/available", getAvailableSlots);
appointmentRouter.get("/my", protect, authorize("client"), getMyAppointments);
appointmentRouter.get("/provider", protect, authorize("provider"), getProviderAppointments);
appointmentRouter.post("/", protect, authorize("client"), bookAppointment);

appointmentRouter.get("/:id", protect, getAppointmentById);
appointmentRouter.patch("/:id/cancel", protect, cancelAppointment);
appointmentRouter.patch("/:id/status", protect, authorize("provider"), changeStatus);

export default appointmentRouter;