import express from "express";
import dotenv from "dotenv";
import sequelize from "./config/database.js";
import userRouter from "./routers/user.router.js";
import serviceRouter from "./routers/service.router.js";
import workingHoursRouter from "./routers/workingHours.router.js";
import appointmentRouter from "./routers/appointment.router.js";
import categoryRouter from "./routers/category.router.js";
import providerRouter from "./routers/provider.router.js";
import notificationRouter from "./routers/notification.router.js";
import { seedCategories } from "./models/Category.js";
import { migrate } from "./config/migrate.js";
import cors from "cors";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173", 
}));
app.use(express.json());

app.use("/api/auth", userRouter);
app.use("/api/services", serviceRouter);
app.use("/api/working-hours", workingHoursRouter);
app.use("/api/appointments", appointmentRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/providers", providerRouter);
app.use("/api/notifications", notificationRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "المسار غير موجود" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "صيغة JSON غير صحيحة" });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "خطأ في الخادم" });
});


const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync();
    await migrate();
    await seedCategories();
    console.log("Tables synced");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

startServer();