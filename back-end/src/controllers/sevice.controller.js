import { Op } from "sequelize";
import Service from "../models/Service.js";
import User from "../models/User.js";
import Category from "../models/Category.js";

const validateServiceData = (
  { name, price, durationMinutes },
  isUpdate = false,
) => {
  if (!isUpdate || name !== undefined) {
    if (!name || !name.trim()) return "اسم الخدمة مطلوب";
  }
  if (!isUpdate || price !== undefined) {
    if (price === undefined || isNaN(price) || Number(price) < 0) {
      return "السعر يجب أن يكون رقماً موجباً";
    }
  }
  if (!isUpdate || durationMinutes !== undefined) {
    const d = Number(durationMinutes);
    if (!Number.isInteger(d) || d < 5 || d > 480) {
      return "مدة الخدمة يجب أن تكون عدداً صحيحاً بين 5 و 480 دقيقة";
    }
  }
  return null;
}

const providerInclude = {
  model: User,
  as: "provider",
  attributes: ["userId", "fullName", "phone", "businessName", "categoryId"],
  include: [{ model: Category, as: "category", attributes: ["categoryId", "name", "slug", "icon"] }],
}

const getServices = async (req, res) => {
  try {
    const { search, providerId, minPrice, maxPrice, categoryId } = req.query;

    const where = { isActive: true };

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { "$provider.businessName$": { [Op.like]: `%${search}%` } }, 
      ];
    }
    if (providerId) where.providerId = providerId;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price[Op.gte] = minPrice;
      if (maxPrice) where.price[Op.lte] = maxPrice;
    }

    const services = await Service.findAll({
      where,
      include: [{ ...providerInclude, where: { isActive: true, ...(categoryId && { categoryId }) } }],
      order: [["createdAt", "DESC"]],
    });

    return res
      .status(200)
      .json({ success: true, count: services.length, data: services });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

const getServiceById = async (req, res) => {
  try {
    const service = await Service.findOne({
      where: { serviceId: req.params.id, isActive: true },
      include: [providerInclude],
    });
    if (!service) {
      return res
        .status(404)
        .json({ success: false, message: "الخدمة غير موجودة" });
    }
    return res.status(200).json({ success: true, data: service });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

const getMyServices = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { providerId: req.user.userId },
      order: [["createdAt", "DESC"]],
    });
    return res
      .status(200)
      .json({ success: true, count: services.length, data: services });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

const createService = async (req, res) => {
  try {
    const error = validateServiceData(req.body);
    if (error) return res.status(400).json({ success: false, message: error });

    const { name, description, price, durationMinutes } = req.body;

    const service = await Service.create({
      name: name.trim(),
      description,
      price,
      durationMinutes,
      providerId: req.user.userId,
    });

    return res
      .status(201)
      .json({
        success: true,
        message: "تمت إضافة الخدمة بنجاح",
        data: service,
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

const findOwnService = async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) {
    res.status(404).json({ success: false, message: "الخدمة غير موجودة" });
    return null;
  }
  if (service.providerId !== req.user.userId) {
    res
      .status(403)
      .json({ success: false, message: "لا يمكنك تعديل خدمة لا تملكها" });
    return null;
  }
  return service;
}

const updateService = async (req, res) => {
  try {
    const service = await findOwnService(req, res);
    if (!service) return;

    const error = validateServiceData(req.body, true);
    if (error) return res.status(400).json({ success: false, message: error });

    const { name, description, price, durationMinutes } = req.body;
    if (name !== undefined) service.name = name.trim();
    if (description !== undefined) service.description = description;
    if (price !== undefined) service.price = price;
    if (durationMinutes !== undefined)
      service.durationMinutes = durationMinutes;

    await service.save();

    return res
      .status(200)
      .json({ success: true, message: "تم تعديل الخدمة بنجاح", data: service });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

const setServiceStatus = async (req, res) => {
  try {
    const service = await findOwnService(req, res);
    if (!service) return;

    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res
        .status(400)
        .json({
          success: false,
          message: "isActive يجب أن تكون true أو false",
        });
    }

    service.isActive = isActive;
    await service.save();

    return res.status(200).json({
      success: true,
      message: isActive ? "تم تفعيل الخدمة" : "تم إيقاف الخدمة",
      data: service,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export {
  getServices,
  getServiceById,
  getMyServices,
  createService,
  updateService,
  setServiceStatus,
};
