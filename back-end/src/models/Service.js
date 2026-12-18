import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";

const Service = sequelize.define(
  "Service",
  {
    serviceId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    durationMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "services",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: false,
  }
);

User.hasMany(Service, {
  foreignKey: { name: "providerId", allowNull: false },
  as: "services",
});
Service.belongsTo(User, { foreignKey: "providerId", as: "provider" });

export default Service;