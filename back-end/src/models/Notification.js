import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";
import Appointment from "./Appointment.js";

export const NOTIFICATION_TYPES = [
  "new_booking",
  "booking_confirmed",
  "booking_completed",
  "booking_cancelled",
];

const Notification = sequelize.define(
  "Notification",
  {
    notificationId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    type: {
      type: DataTypes.ENUM(...NOTIFICATION_TYPES),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    message: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "notifications",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: false,
    indexes: [{ fields: ["userId", "isRead"] }],
  },
);

User.hasMany(Notification, {
  foreignKey: { name: "userId", allowNull: false },
  as: "notifications",
  onDelete: "CASCADE",
});
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });

Appointment.hasMany(Notification, {
  foreignKey: { name: "appointmentId", allowNull: true },
  as: "notifications",
  onDelete: "SET NULL",
});
Notification.belongsTo(Appointment, {
  foreignKey: "appointmentId",
  as: "appointment",
});

export default Notification;
