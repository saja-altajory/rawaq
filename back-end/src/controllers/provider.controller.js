import { Op } from "sequelize";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Service from "../models/Service.js";
import WorkingHours from "../models/WorkingHours.js";

const categoryInclude = {
  model: Category,
  as: "category",
  attributes: ["categoryId", "name", "slug", "icon"],
};

const toPublicProvider = (p) => ({
  providerId: p.userId,
  businessName: p.businessName || p.fullName,
  fullName: p.fullName,
  phone: p.phone,
  category: p.category || null,
});

const getProviders = async (req, res) => {
  try {
    const { categoryId, search } = req.query;

    const where = { role: "provider", isActive: true };
    if (categoryId) where.categoryId = categoryId;
    if (search) {
      where[Op.or] = [
        { businessName: { [Op.like]: `%${search}%` } },
        { fullName: { [Op.like]: `%${search}%` } },
      ];
    }

    const providers = await User.findAll({
      where,
      attributes: ["userId", "fullName", "businessName", "phone"],
      include: [
        categoryInclude,
        {
          model: Service,
          as: "services",
          where: { isActive: true },
          attributes: ["serviceId", "price", "durationMinutes"],
          required: true,
        },
      ],
      order: [
        ["businessName", "ASC"],
        ["fullName", "ASC"],
      ],
    });

    const data = providers.map((p) => {
      const prices = p.services.map((s) => Number(s.price));
      return {
        ...toPublicProvider(p),
        servicesCount: p.services.length,
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
      };
    });

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getProviderById = async (req, res) => {
  try {
    const provider = await User.findOne({
      where: { userId: req.params.id, role: "provider", isActive: true },
      attributes: ["userId", "fullName", "businessName", "phone"],
      include: [categoryInclude],
    });
    if (!provider) {
      return res
        .status(404)
        .json({ success: false, message: "مزوّد الخدمة غير موجود" });
    }

    const [services, hours] = await Promise.all([
      Service.findAll({
        where: { providerId: provider.userId, isActive: true },
        attributes: [
          "serviceId",
          "name",
          "description",
          "price",
          "durationMinutes",
        ],
        order: [["name", "ASC"]],
      }),
      WorkingHours.findAll({
        where: { providerId: provider.userId },
        attributes: ["dayOfWeek", "startTime", "endTime"],
        order: [["dayOfWeek", "ASC"]],
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { ...toPublicProvider(provider), services, workingHours: hours },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export { getProviders, getProviderById };
