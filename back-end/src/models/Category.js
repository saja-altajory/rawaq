import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";
import User from "./User.js";

const Category = sequelize.define(
  "Category",
  {
    categoryId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    icon: {
      type: DataTypes.STRING(50),
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "categories",
    timestamps: false,
  },
);

Category.hasMany(User, {
  foreignKey: { name: "categoryId", allowNull: true },
  as: "providers",
});
User.belongsTo(Category, { foreignKey: "categoryId", as: "category" });

export const DEFAULT_CATEGORIES = [
  {
    slug: "health",
    name: "مستشفيات وعيادات",
    icon: "Stethoscope",
    sortOrder: 1,
  },
  { slug: "beauty", name: "مراكز تجميل", icon: "Sparkles", sortOrder: 2 },
  { slug: "barber", name: "صالونات حلاقة", icon: "Scissors", sortOrder: 3 },
  { slug: "cars", name: "خدمات السيارات", icon: "Car", sortOrder: 4 },
  { slug: "fitness", name: "رياضة ولياقة", icon: "Dumbbell", sortOrder: 5 },
  { slug: "consulting", name: "استشارات", icon: "Briefcase", sortOrder: 6 },
  {
    slug: "education",
    name: "تعليم ودروس",
    icon: "GraduationCap",
    sortOrder: 7,
  },
  { slug: "other", name: "خدمات أخرى", icon: "LayoutGrid", sortOrder: 99 },
];

export const seedCategories = async () => {
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.findOrCreate({ where: { slug: cat.slug }, defaults: cat });
  }
};

export default Category;
