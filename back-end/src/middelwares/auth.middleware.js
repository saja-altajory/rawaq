import jwt from "jsonwebtoken";
import { isRevoked } from "../utils/tokenStore.js";

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "غير مصرّح، التوكن مفقود" });
  }

  const token = authHeader.split(" ")[1];

  if (isRevoked(token)) {
    return res.status(401).json({ success: false, message: "تم تسجيل الخروج، سجّل الدخول من جديد" });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); 
    req.token = token;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "توكن غير صالح أو منتهي" });
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "ليس لديك صلاحية لهذا الإجراء" });
  }
  next();
};