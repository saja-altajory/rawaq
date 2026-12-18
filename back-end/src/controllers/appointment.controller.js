import { Op } from "sequelize";
import sequelize from "../config/database.js";
import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import WorkingHours from "../models/WorkingHours.js";
import { notifyAppointment } from "../utils/notify.js";
import {
  timeToMinutes,
  minutesToTime,
  normalizeTime,
  isValidDateStr,
  todayStr,
  nowTimeStr,
  dayOfWeekOf,
  toDateTime,
} from "../utils/time.js";

const CLIENT_CANCEL_LIMIT_HOURS = 2;
const ACTIVE_STATUSES = ["pending", "confirmed"]; 
const ALL_STATUSES = ["pending", "confirmed", "completed", "cancelled"];
const STATUS_TRANSITIONS = {
  pending: ["confirmed"],
  confirmed: ["completed"],
};
const STATUS_LABELS = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  completed: "مكتمل",
  cancelled: "ملغي",
};

const appointmentIncludes = [
  { model: Service, as: "service", attributes: ["serviceId", "name", "price", "durationMinutes"] },
  { model: User, as: "client", attributes: ["userId", "fullName", "phone"] },
  { model: User, as: "provider", attributes: ["userId", "fullName", "phone", "businessName"] },
];

const httpError = (status, message) => Object.assign(new Error(message), { status });

const sendError = (res, error) =>
  res.status(error.status || 500).json({ success: false, message: error.message });

// تجيب خدمة فعّالة عند بروفايدر فعّال
const findBookableService = (serviceId, transaction) =>
  Service.findOne({
    where: { serviceId, isActive: true },
    include: [{ model: User, as: "provider", where: { isActive: true }, attributes: ["userId"] }],
    transaction,
  });

// حساب الأوقات المتاحة 
const computeAvailableSlots = async (service, date, transaction) => {
  const hours = await WorkingHours.findOne({
    where: { providerId: service.providerId, dayOfWeek: dayOfWeekOf(date) },
    transaction,
  });
  if (!hours) return []; 

  const booked = await Appointment.findAll({
    where: {
      providerId: service.providerId,
      apptDate: date,
      status: { [Op.in]: ACTIVE_STATUSES },
    },
    attributes: ["startTime", "endTime"],
    transaction,
  });
  const bookedRanges = booked.map((a) => [timeToMinutes(a.startTime), timeToMinutes(a.endTime)]);

  const dayStart = timeToMinutes(hours.startTime);
  const dayEnd = timeToMinutes(hours.endTime);
  const duration = service.durationMinutes;
  const isToday = date === todayStr();
  const nowMinutes = timeToMinutes(nowTimeStr());

  const slots = [];
  for (let start = dayStart; start + duration <= dayEnd; start += duration) {
    const end = start + duration;
    if (isToday && start <= nowMinutes) continue;
    // تداخل: بداية القديم قبل نهاية الجديد، ونهاية القديم بعد بداية الجديد
    const overlaps = bookedRanges.some(([bStart, bEnd]) => bStart < end && bEnd > start);
    if (!overlaps) slots.push({ startTime: minutesToTime(start), endTime: minutesToTime(end) });
  }
  return slots;
};

const getAvailableSlots = async (req, res) => {
  try {
    const { serviceId, date } = req.query;

    if (!serviceId || !isValidDateStr(date)) {
      return res.status(400).json({ success: false, message: "serviceId والتاريخ (YYYY-MM-DD) مطلوبان" });
    }
    if (date < todayStr()) {
      return res.status(400).json({ success: false, message: "لا يمكن عرض أوقات لتاريخ ماضٍ" });
    }

    const service = await findBookableService(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: "الخدمة غير موجودة أو غير متاحة" });
    }

    const slots = await computeAvailableSlots(service, date);

    return res.status(200).json({
      success: true,
      data: {
        serviceId: service.serviceId,
        providerId: service.providerId,
        date,
        durationMinutes: service.durationMinutes,
        slots,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// حجز موعد (للعميل) 
const bookAppointment = async (req, res) => {
  try {
    const { serviceId, apptDate } = req.body;
    const startTime = normalizeTime(req.body.startTime);
    const clientId = req.user.userId;

    if (!serviceId || !isValidDateStr(apptDate) || !startTime) {
      return res.status(400).json({
        success: false,
        message: "serviceId والتاريخ (YYYY-MM-DD) ووقت البداية (HH:mm) مطلوبة",
      });
    }
    if (apptDate < todayStr()) {
      return res.status(400).json({ success: false, message: "لا يمكن الحجز في تاريخ ماضٍ" });
    }

    const appointment = await sequelize.transaction(async (t) => {
      const service = await findBookableService(serviceId, t);
      if (!service) throw httpError(404, "الخدمة غير موجودة أو غير متاحة");

      await User.findByPk(service.providerId, { transaction: t, lock: t.LOCK.UPDATE });

      // نتأكد إن الوقت المطلوب من ضمن الأوقات المتاحة
      const slots = await computeAvailableSlots(service, apptDate, t);
      const slot = slots.find((s) => s.startTime === startTime);
      if (!slot) {
        throw httpError(409, "هذا الوقت غير متاح، اختر وقتاً من الأوقات المتاحة");
      }

      // العميل ما يحجزش موعدين في نفس الوقت
      const clientConflict = await Appointment.findOne({
        where: {
          clientId,
          apptDate,
          status: { [Op.in]: ACTIVE_STATUSES },
          startTime: { [Op.lt]: slot.endTime },
          endTime: { [Op.gt]: slot.startTime },
        },
        transaction: t,
      });
      if (clientConflict) throw httpError(409, "لديك حجز آخر في نفس الوقت");

      return Appointment.create(
        {
          clientId,
          providerId: service.providerId, // من الخدمة نفسها مش من العميل
          serviceId: service.serviceId,
          apptDate,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: "pending",
        },
        { transaction: t }
      );
    });

    const full = await Appointment.findByPk(appointment.appointmentId, { include: appointmentIncludes });
    await notifyAppointment(appointment.appointmentId, "booked", clientId); // إشعار للمزوّد

    return res.status(201).json({ success: true, message: "تم الحجز بنجاح", data: full });
  } catch (error) {
    return sendError(res, error);
  }
};


const buildListWhere = (query) => {
  const { type, status, date } = query;
  const where = {};

  if (status) {
    if (!ALL_STATUSES.includes(status)) throw httpError(400, "الحالة غير صحيحة");
    where.status = status;
  }
  if (date) {
    if (!isValidDateStr(date)) throw httpError(400, "صيغة التاريخ غير صحيحة (YYYY-MM-DD)");
    where.apptDate = date;
  }

  const today = todayStr();
  const now = nowTimeStr();
  if (type === "upcoming") {
    where[Op.or] = [
      { apptDate: { [Op.gt]: today } },
      { apptDate: today, startTime: { [Op.gte]: now } },
    ];
  } else if (type === "past") {
    where[Op.or] = [
      { apptDate: { [Op.lt]: today } },
      { apptDate: today, startTime: { [Op.lt]: now } },
    ];
  } else if (type) {
    throw httpError(400, "type يجب أن يكون upcoming أو past");
  }

  const dir = type === "past" ? "DESC" : "ASC";
  return { where, order: [["apptDate", dir], ["startTime", dir]] };
};

// حجوزاتي (للعميل)
const getMyAppointments = async (req, res) => {
  try {
    const { where, order } = buildListWhere(req.query);
    where.clientId = req.user.userId;

    const appointments = await Appointment.findAll({ where, order, include: appointmentIncludes });
    return res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    return sendError(res, error);
  }
};

const getProviderAppointments = async (req, res) => {
  try {
    const { where, order } = buildListWhere(req.query);
    where.providerId = req.user.userId;

    const appointments = await Appointment.findAll({ where, order, include: appointmentIncludes });
    return res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    return sendError(res, error);
  }
};

const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id, {
      include: [...appointmentIncludes, { model: User, as: "canceller", attributes: ["userId", "fullName", "role"] }],
    });
    if (!appointment) {
      return res.status(404).json({ success: false, message: "الحجز غير موجود" });
    }

    const uid = req.user.userId;
    if (appointment.clientId !== uid && appointment.providerId !== uid) {
      return res.status(403).json({ success: false, message: "لا يمكنك عرض هذا الحجز" });
    }

    return res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    return sendError(res, error);
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "الحجز غير موجود" });
    }

    const uid = req.user.userId;
    const isClient = appointment.clientId === uid;
    const isProvider = appointment.providerId === uid;
    if (!isClient && !isProvider) {
      return res.status(403).json({ success: false, message: "لا يمكنك إلغاء هذا الحجز" });
    }

    if (!ACTIVE_STATUSES.includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: `لا يمكن إلغاء حجز حالته "${STATUS_LABELS[appointment.status]}"`,
      });
    }

    const start = toDateTime(appointment.apptDate, appointment.startTime);
    const hoursLeft = (start - Date.now()) / (1000 * 60 * 60);

    if (hoursLeft <= 0) {
      return res.status(400).json({ success: false, message: "لا يمكن إلغاء موعد بدأ أو انتهى" });
    }
    if (isClient && hoursLeft < CLIENT_CANCEL_LIMIT_HOURS) {
      return res.status(400).json({
        success: false,
        message: `لا يمكن الإلغاء قبل الموعد بأقل من ${CLIENT_CANCEL_LIMIT_HOURS} ساعات`,
      });
    }

    appointment.status = "cancelled";
    appointment.cancelledAt = new Date();
    appointment.cancelledBy = uid;
    await appointment.save();
    await notifyAppointment(appointment.appointmentId, "cancelled", uid); // إشعار للطرف الثاني

    return res.status(200).json({ success: true, message: "تم إلغاء الحجز", data: appointment });
  } catch (error) {
    return sendError(res, error);
  }
};

const changeStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findByPk(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: "الحجز غير موجود" });
    }
    if (appointment.providerId !== req.user.userId) {
      return res.status(403).json({ success: false, message: "لا يمكنك تعديل هذا الحجز" });
    }

    const allowed = STATUS_TRANSITIONS[appointment.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `لا يمكن تغيير الحالة من "${STATUS_LABELS[appointment.status]}" إلى "${STATUS_LABELS[status] || status}"`,
      });
    }

    if (status === "completed" && toDateTime(appointment.apptDate, appointment.startTime) > new Date()) {
      return res.status(400).json({ success: false, message: "لا يمكن إتمام موعد لم يبدأ بعد" });
    }

    appointment.status = status;
    await appointment.save();
    await notifyAppointment(appointment.appointmentId, status, req.user.userId); // إشعار للعميل

    return res.status(200).json({
      success: true,
      message: `تم تغيير الحالة إلى "${STATUS_LABELS[status]}"`,
      data: appointment,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

export {
  getAvailableSlots,
  bookAppointment,
  getMyAppointments,
  getProviderAppointments,
  getAppointmentById,
  cancelAppointment,
  changeStatus,
};