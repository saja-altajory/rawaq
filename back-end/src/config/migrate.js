import { DataTypes } from "sequelize";
import sequelize from "./database.js";

export const migrate = async () => {
  const qi = sequelize.getQueryInterface();
  const users = await qi.describeTable("users");

  if (!users.businessName) {
    await qi.addColumn("users", "businessName", { type: DataTypes.STRING(150), allowNull: true });
    console.log("Migration: added users.businessName");
  }

  if (!users.categoryId) {
    await qi.addColumn("users", "categoryId", {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "categories", key: "categoryId" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
    console.log("Migration: added users.categoryId");
  }
};
