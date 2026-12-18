import Notification from "../models/Notification.js";
import Appointment from "../models/Appointment.js";

const MAX_LIMIT = 50;

const unreadCountOf = (userId) => Notification.count({ where: { userId, isRead: false } });

const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.userId;
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), MAX_LIMIT);
    const page = Math.max(parseInt(req.query.page) || 1, 1);

    const where = { userId };
    if (req.query.unread === "true") where.isRead = false;

    const { rows, count } = await Notification.findAndCountAll({
      where,
      include: [{ model: Appointment, as: "appointment", attributes: ["appointmentId", "apptDate", "startTime", "status"] }],
      order: [["createdAt", "DESC"], ["notificationId", "DESC"]],
      limit,
      offset: (page - 1) * limit,
    });

    return res.status(200).json({
      success: true,
      count: rows.length,
      total: count,
      page,
      unreadCount: await unreadCountOf(userId),
      data: rows,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


const getUnreadCount = async (req, res) => {
  try {
    return res.status(200).json({ success: true, unreadCount: await unreadCountOf(req.user.userId) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: { notificationId: req.params.id, userId: req.user.userId }, 
    });
    if (!notification) {
      return res.status(404).json({ success: false, message: "الإشعار غير موجود" });
    }
    if (!notification.isRead) {
      notification.isRead = true;
      await notification.save();
    }
    return res.status(200).json({
      success: true,
      data: notification,
      unreadCount: await unreadCountOf(req.user.userId),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const [updated] = await Notification.update(
      { isRead: true },
      { where: { userId: req.user.userId, isRead: false } }
    );
    return res.status(200).json({ success: true, message: "تم تعليم كل الإشعارات كمقروءة", updated, unreadCount: 0 });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const deleted = await Notification.destroy({
      where: { notificationId: req.params.id, userId: req.user.userId },
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "الإشعار غير موجود" });
    }
    return res.status(200).json({
      success: true,
      message: "تم حذف الإشعار",
      unreadCount: await unreadCountOf(req.user.userId),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export { getMyNotifications, getUnreadCount, markAsRead, markAllAsRead, deleteNotification };
