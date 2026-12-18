import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";

const WorkingHours = sequelize.define(
  "WorkingHours",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    dayOfWeek: {
      type: DataTypes.TINYINT,
      allowNull: false,
      validate: { min: 0, max: 6 },
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },
  },
  {
    tableName: "working_hours",
    timestamps: false,
    indexes: [
      { unique: true, fields: ["providerId", "dayOfWeek"] },
    ],
  }
);

User.hasMany(WorkingHours, {
  foreignKey: { name: "providerId", allowNull: false },
  as: "workingHours",
});
WorkingHours.belongsTo(User, { foreignKey: "providerId", as: "provider" });

export default WorkingHours;