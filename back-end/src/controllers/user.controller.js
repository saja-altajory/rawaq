import { Op } from "sequelize";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Category from "../models/Category.js";
import { revokeToken } from "../utils/tokenStore.js";

const ALLOWED_ROLES = ["client", "provider"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const categoryInclude = { model: Category, as: "category", attributes: ["categoryId", "name", "slug", "icon"] };

const toPublicUser = (user) => ({
  userId: user.userId,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  ...(user.role === "provider" && {
    businessName: user.businessName || null,
    categoryId: user.categoryId || null,
    category: user.category || null,
  }),
});

const validateBusiness = async (businessName, categoryId) => {
  if (!businessName || businessName.trim().length < 2) return "اسم النشاط مطلوب (حرفين على الأقل)";
  if (!categoryId) return "تصنيف النشاط مطلوب";
  const category = await Category.findByPk(categoryId);
  if (!category) return "تصنيف النشاط غير صحيح";
  return null;
};

const createAccount = async (req, res) => {
  try {
    const { fullName, email, phone, password, role = "client", businessName, categoryId } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: "جميع الحقول مطلوبة" });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "صيغة البريد الإلكتروني غير صحيحة" });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "كلمة السر لازم تكون 8 أحرف على الأقل" });
    }
    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: "الدور يجب أن يكون client أو provider" });
    }
    if (role === "provider") {
      const businessError = await validateBusiness(businessName, categoryId);
      if (businessError) return res.status(400).json({ success: false, message: businessError });
    }

    const existing = await User.findOne({
      where: { [Op.or]: [{ email: normalizedEmail }, { phone }] },
    });
    if (existing) {
      const message =
        existing.email === normalizedEmail
          ? "البريد الإلكتروني مستخدم بالفعل"
          : "رقم الهاتف موجود مسبقا";
      return res.status(400).json({ success: false, message });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash,
      role,
      ...(role === "provider" && { businessName: businessName.trim(), categoryId }),
    });
    await user.reload({ include: [categoryInclude] });

    return res.status(201).json({
      success: true,
      message: "تم إنشاء الحساب بنجاح",
      data: toPublicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "البريد الإلكتروني وكلمة المرور مطلوبان" });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() }, include: [categoryInclude] });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ success: false, message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "الحساب موقوف، تواصل مع الإدارة" });
    }

    const token = jwt.sign(
      { userId: user.userId, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

    return res.status(200).json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      token,
      data: toPublicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const logout = (req, res) => {
  revokeToken(req.token, req.user.exp);
  return res.status(200).json({ success: true, message: "تم تسجيل الخروج بنجاح" });
};

const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, { include: [categoryInclude] });
    if (!user) {
      return res.status(404).json({ success: false, message: "المستخدم غير موجود" });
    }
    return res.status(200).json({ success: true, data: toPublicUser(user) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, currentPassword, newPassword, businessName, categoryId } = req.body;

    const user = await User.findByPk(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "المستخدم غير موجود" });
    }

    if (fullName) user.fullName = fullName.trim();

    if (user.role === "provider" && (businessName !== undefined || categoryId !== undefined)) {
      const nextName = businessName !== undefined ? businessName : user.businessName;
      const nextCategory = categoryId !== undefined ? categoryId : user.categoryId;
      const businessError = await validateBusiness(nextName, nextCategory);
      if (businessError) return res.status(400).json({ success: false, message: businessError });
      user.businessName = nextName.trim();
      user.categoryId = nextCategory;
    }

    if (phone && phone !== user.phone) {
      const phoneTaken = await User.findOne({
        where: { phone, userId: { [Op.ne]: user.userId } },
      });
      if (phoneTaken) {
        return res.status(400).json({ success: false, message: "رقم الهاتف موجود مسبقا" });
      }
      user.phone = phone.trim();
    }
    if (newPassword) {
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
        return res.status(400).json({ success: false, message: "كلمة السر الحالية غير صحيحة" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ success: false, message: "كلمة السر الجديدة لازم تكون 8 أحرف على الأقل" });
      }
      user.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    await user.save();
    await user.reload({ include: [categoryInclude] });

    return res.status(200).json({
      success: true,
      message: "تم تحديث البيانات بنجاح",
      data: toPublicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export { 
  createAccount, 
  login, 
  logout, 
  getMe, 
  updateProfile };