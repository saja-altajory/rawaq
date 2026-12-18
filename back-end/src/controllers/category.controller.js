import { fn, col } from "sequelize";
import Category from "../models/Category.js";
import User from "../models/User.js";

const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({ order: [["sortOrder", "ASC"], ["name", "ASC"]] });

    const counts = await User.findAll({
      attributes: ["categoryId", [fn("COUNT", col("userId")), "count"]],
      where: { role: "provider", isActive: true },
      group: ["categoryId"],
      raw: true,
    });
    const countMap = Object.fromEntries(counts.map((c) => [c.categoryId, Number(c.count)]));

    const data = categories.map((c) => ({
      ...c.toJSON(),
      providersCount: countMap[c.categoryId] || 0,
    }));

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export { getCategories };
