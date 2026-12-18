const pad = (n) => String(n).padStart(2, "0");

// "09:30:00" -> 570
export const timeToMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

// 570 -> "09:30:00"
export const minutesToTime = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00`;

// يقبل "9:00" أو "09:00" أو "09:00:00" ويرجّع "09:00:00"، أو null
export const normalizeTime = (value) => {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const [, h, m, s = "00"] = match;
  if (+h > 23 || +m > 59 || +s > 59) return null;
  return `${h.padStart(2, "0")}:${m}:${s}`;
};

export const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayStr = () => toDateStr(new Date());

export const nowTimeStr = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export const isValidDateStr = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00`);
  return !isNaN(d) && toDateStr(d) === value;
};

export const dayOfWeekOf = (dateStr) => new Date(`${dateStr}T00:00:00`).getDay();

export const toDateTime = (dateStr, timeStr) => new Date(`${dateStr}T${timeStr}`);