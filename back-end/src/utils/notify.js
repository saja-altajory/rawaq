import Notification from "../models/Notification.js";
import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

const formatDate = (dateStr) =>
  new Date(`${dateStr}T00:00:00`).toLocaleDateString("ar-LY-u-nu-latn", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

const formatTime = (timeStr) => {
  const [h, m] = String(timeStr).split(":").map(Number);
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "ص" : "م"}`;
};

const businessName = (provider) => provider?.businessName || provider?.fullName || "المركز";

const buildNotification = (event, appt, actorId) => {
  const service = appt.service?.name || "الخدمة";
  const client = appt.client?.fullName || "عميل";
  const business = businessName(appt.provider);
  const when = `${formatDate(appt.apptDate)} الساعة ${formatTime(appt.startTime)}`;

  switch (event) {
    case "booked":
      return {
        userId: appt.providerId,
        type: "new_booking",
        title: "طلب حجز جديد",
        message: `${client} حجز ${service} يوم ${when}، بانتظار تأكيدك`,
      };
    case "confirmed":
      return {
        userId: appt.clientId,
        type: "booking_confirmed",
        title: "تم تأكيد موعدك",
        message: `${business} أكّد موعدك لـ ${service} يوم ${when}`,
      };
    case "completed":
      return {
        userId: appt.clientId,
        type: "booking_completed",
        title: "تم إتمام موعدك",
        message: `شكراً لزيارتك ${business}، تم إتمام ${service}`,
      };
    case "cancelled": {
      const byClient = actorId === appt.clientId;
      return byClient
        ? {
            userId: appt.providerId,
            type: "booking_cancelled",
            title: "ألغى العميل حجزه",
            message: `${client} ألغى حجز ${service} يوم ${when}`,
          }
        : {
            userId: appt.clientId,
            type: "booking_cancelled",
            title: "ألغى المركز موعدك",
            message: `${business} ألغى موعدك لـ ${service} يوم ${when}`,
          };
    }
    default:
      return null;
  }
};
export const notifyAppointment = async (appointmentId, event, actorId) => {
  try {
    const appt = await Appointment.findByPk(appointmentId, {
      include: [
        { model: Service, as: "service", attributes: ["name"] },
        { model: User, as: "client", attributes: ["fullName"] },
        { model: User, as: "provider", attributes: ["fullName", "businessName"] },
      ],
    });
    if (!appt) return;

    const data = buildNotification(event, appt, actorId);
    if (!data) return;

    await Notification.create({ ...data, appointmentId: appt.appointmentId });
  } catch (error) {
    console.error("Failed to create notification:", error.message);
  }
};
