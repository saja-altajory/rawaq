import sequelize from "../config/database.js";
import WorkingHours from "../models/WorkingHours.js";
import User from "../models/User.js";

const DAY_NAMES = [
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
  "السبت",
];

const normalizeTime = (value) => {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const [, h, m, s = "00"] = match;
  if (+h > 23 || +m > 59 || +s > 59) return null;
  return `${h.padStart(2, "0")}:${m}:${s}`;
};

const formatHours = (rows) =>
  rows.map((r) => ({
    dayOfWeek: r.dayOfWeek,
    dayName: DAY_NAMES[r.dayOfWeek],
    startTime: r.startTime,
    endTime: r.endTime,
  }));

const getProviderHours = async (req, res) => {
  try {
    const provider = await User.findOne({
      where: {
        userId: req.params.providerId,
        role: "provider",
        isActive: true,
      },
    });
    if (!provider) {
      return res
        .status(404)
        .json({ success: false, message: "مزوّد الخدمة غير موجود" });
    }

    const hours = await WorkingHours.findAll({
      where: { providerId: provider.userId },
      order: [["dayOfWeek", "ASC"]],
    });

    return res.status(200).json({ success: true, data: formatHours(hours) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMyHours = async (req, res) => {
  try {
    const hours = await WorkingHours.findAll({
      where: { providerId: req.user.userId },
      order: [["dayOfWeek", "ASC"]],
    });
    return res.status(200).json({ success: true, data: formatHours(hours) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const setMyHours = async (req, res) => {
  try {
    const { days } = req.body;

    if (!Array.isArray(days)) {
      return res
        .status(400)
        .json({ success: false, message: "days يجب أن تكون مصفوفة" });
    }

    const seenDays = new Set();
    const rows = [];

    for (const item of days) {
      const day = Number(item.dayOfWeek);
      if (!Number.isInteger(day) || day < 0 || day > 6) {
        return res
          .status(400)
          .json({
            success: false,
            message: "dayOfWeek يجب أن يكون من 0 (الأحد) إلى 6 (السبت)",
          });
      }
      if (seenDays.has(day)) {
        return res
          .status(400)
          .json({ success: false, message: `يوم ${DAY_NAMES[day]} مكرر` });
      }
      seenDays.add(day);

      const startTime = normalizeTime(item.startTime);
      const endTime = normalizeTime(item.endTime);
      if (!startTime || !endTime) {
        return res
          .status(400)
          .json({
            success: false,
            message: `صيغة الوقت غير صحيحة في يوم ${DAY_NAMES[day]} (استخدم HH:mm)`,
          });
      }
      if (startTime >= endTime) {
        return res
          .status(400)
          .json({
            success: false,
            message: `وقت البداية يجب أن يكون قبل وقت النهاية في يوم ${DAY_NAMES[day]}`,
          });
      }

      rows.push({
        providerId: req.user.userId,
        dayOfWeek: day,
        startTime,
        endTime,
      });
    }

    await sequelize.transaction(async (t) => {
      await WorkingHours.destroy({
        where: { providerId: req.user.userId },
        transaction: t,
      });
      if (rows.length) await WorkingHours.bulkCreate(rows, { transaction: t });
    });

    rows.sort((a, b) => a.dayOfWeek - b.dayOfWeek);

    return res.status(200).json({
      success: true,
      message: "تم حفظ أوقات العمل بنجاح",
      data: formatHours(rows),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const setDay = async (req, res) => {
  try {
    const day = Number(req.params.dayOfWeek);
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      return res
        .status(400)
        .json({
          success: false,
          message: "dayOfWeek يجب أن يكون من 0 (الأحد) إلى 6 (السبت)",
        });
    }

    const startTime = normalizeTime(req.body.startTime);
    const endTime = normalizeTime(req.body.endTime);
    if (!startTime || !endTime) {
      return res
        .status(400)
        .json({
          success: false,
          message: "صيغة الوقت غير صحيحة (استخدم HH:mm)",
        });
    }
    if (startTime >= endTime) {
      return res
        .status(400)
        .json({
          success: false,
          message: "وقت البداية يجب أن يكون قبل وقت النهاية",
        });
    }

    const [row, created] = await WorkingHours.findOrCreate({
      where: { providerId: req.user.userId, dayOfWeek: day },
      defaults: { startTime, endTime },
    });
    if (!created) {
      row.startTime = startTime;
      row.endTime = endTime;
      await row.save();
    }

    return res.status(created ? 201 : 200).json({
      success: true,
      message: created
        ? `تمت إضافة يوم ${DAY_NAMES[day]}`
        : `تم تعديل يوم ${DAY_NAMES[day]}`,
      data: formatHours([row])[0],
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteDay = async (req, res) => {
  try {
    const day = Number(req.params.dayOfWeek);
    const deleted = await WorkingHours.destroy({
      where: { providerId: req.user.userId, dayOfWeek: day },
    });
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "هذا اليوم غير موجود في جدولك" });
    }
    return res
      .status(200)
      .json({ success: true, message: `تم حذف يوم ${DAY_NAMES[day]}` });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export { getProviderHours, getMyHours, setMyHours, setDay, deleteDay };
