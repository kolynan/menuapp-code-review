import { ShoppingBag, Truck, Utensils } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { getJSON, setJSON, getString, setString } from "@/components/_shared/storage/safeStorage";

/* ═══════════════════════════════════════════════════════════════════════════
   STAFF ORDERS MOBILE UTILS
═══════════════════════════════════════════════════════════════════════════ */

export const STATUS_FLOW = {
  new: {
    label: "Новый",
    actionLabel: "Принять",
    nextStatus: "accepted",
    badgeClass: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  accepted: {
    label: "Принят",
    actionLabel: "В работу",
    nextStatus: "in_progress",
    badgeClass: "bg-slate-50 text-slate-600 border border-slate-200",
  },
  in_progress: {
    label: "Готовится",
    actionLabel: "Готово",
    nextStatus: "ready",
    badgeClass: "bg-yellow-50 text-yellow-700 border border-yellow-200",
  },
  ready: {
    label: "Готов",
    actionLabel: "Выдать",
    nextStatus: "served",
    badgeClass: "bg-green-50 text-green-700 border border-green-200",
  },
};

export const TYPE_THEME = {
  hall: {
    label: "Зал",
    icon: Utensils,
    stripeClass: "bg-indigo-500",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  pickup: {
    label: "Самовывоз",
    icon: ShoppingBag,
    stripeClass: "bg-fuchsia-500",
    badgeClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  },
  delivery: {
    label: "Доставка",
    icon: Truck,
    stripeClass: "bg-teal-500",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
};

// FIX SO-S89-01 (v2): OrderStage.name may contain raw i18n keys like "orderprocess.default.new"
// Map known keys AND short names to Russian display names as fallback
export const STAGE_NAME_FALLBACKS = {
  "orderprocess.default.new": "Новый",
  "orderprocess.default.accepted": "Принят",
  "orderprocess.default.in_progress": "Готовится",
  "orderprocess.default.ready": "Готов",
  "orderprocess.default.served": "Выдан",
  "orderprocess.default.cancelled": "Отменён",
  "new": "Новый",
  "accepted": "Принят",
  "in_progress": "Готовится",
  "ready": "Готов",
  "served": "Выдан",
  "cancelled": "Отменён",
};

export function getStageName(stage, t) {
  if (!stage?.name) return "—";
  const name = stage.name;
  // 1. Try t() if available (proper B44 i18n)
  if (t) {
    const translated = t(name);
    if (translated && translated !== name) return translated;
  }
  // 2. Direct lookup in fallback map (exact key or short name)
  if (STAGE_NAME_FALLBACKS[name]) return STAGE_NAME_FALLBACKS[name];
  // 3. Extract last segment from dotted key (e.g. "orderprocess.foo.new" → "new")
  if (name.includes('.')) {
    const lastSegment = name.split('.').pop();
    if (STAGE_NAME_FALLBACKS[lastSegment]) return STAGE_NAME_FALLBACKS[lastSegment];
  }
  // 4. Return raw name as last resort
  return name;
}

export const REQUEST_TYPE_LABELS = {
  call_waiter: "\u041F\u043E\u0437\u0432\u0430\u0442\u044C \u043E\u0444\u0438\u0446\u0438\u0430\u043D\u0442\u0430",
  bill: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0447\u0451\u0442",
  napkins: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0430\u043B\u0444\u0435\u0442\u043A\u0438",
  menu: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u043C\u0435\u043D\u044E",
  other: "\u0414\u0440\u0443\u0433\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441",
};

export const HALL_UI_TEXT = {
  requests: "\u0417\u0410\u041F\u0420\u041E\u0421\u042B",
  requestsShort: "\u0417\u0430\u043F\u0440\u043E\u0441\u044B",
  new: "\u041D\u041E\u0412\u042B\u0415",
  newShort: "\u041D\u043E\u0432\u044B\u0435",
  ready: "\u0413\u041E\u0422\u041E\u0412\u041E",
  readyShort: "\u0412\u044B\u0434\u0430\u0442\u044C",
  inProgress: "\u0412 \u0420\u0410\u0411\u041E\u0422\u0415",
  served: "\u0412\u042B\u0414\u0410\u041D\u041E",
  bill: "\u0421\u0427\u0401\u0422",
  total: "\u0418\u0442\u043E\u0433\u043E",
  remaining: "\u041A \u043E\u043F\u043B\u0430\u0442\u0435",
  paid: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  done: "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E",
  accept: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C",
  acceptAll: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0432\u0441\u0435",
  serve: "\u0412\u044B\u0434\u0430\u0442\u044C",
  serveAll: "\u0412\u044B\u0434\u0430\u0442\u044C \u0432\u0441\u0435",
  show: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C",
  hide: "\u0421\u043A\u0440\u044B\u0442\u044C",
  collapse: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  closeTable: "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u043E\u043B",
  loading: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430...",
  emptyItems: "\u041F\u043E\u0437\u0438\u0446\u0438\u0438 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B",
  itemLoadError: "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u043E\u0437\u0438\u0446\u0438\u0438",
  unnamedItem: "\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u0431\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F",
  noActions: "\u041D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
  otherTableTitle: "\u0427\u0443\u0436\u043E\u0439 \u0441\u0442\u043E\u043B",
  otherTableHint: "\u0417\u0430\u043A\u0440\u0435\u043F\u043B\u0451\u043D \u0437\u0430 \u0434\u0440\u0443\u0433\u0438\u043C \u0441\u043E\u0442\u0440\u0443\u0434\u043D\u0438\u043A\u043E\u043C",
  requestsBlocker: "\u0415\u0441\u0442\u044C \u043D\u0435\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0437\u0430\u043F\u0440\u043E\u0441\u044B",
  newBlocker: "\u0415\u0441\u0442\u044C \u043D\u043E\u0432\u044B\u0435 \u0431\u043B\u044E\u0434\u0430",
  inProgressBlocker: "\u0415\u0441\u0442\u044C \u0431\u043B\u044E\u0434\u0430 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  readyBlocker: "\u0415\u0441\u0442\u044C \u0431\u043B\u044E\u0434\u0430 \u0432 \u0441\u0435\u043A\u0446\u0438\u0438 \u00AB\u0413\u043E\u0442\u043E\u0432\u043E\u00BB",
  acceptRequest: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C",
  serveRequest: "\u0412\u044B\u0434\u0430\u0442\u044C",
  acceptAllRequests: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0432\u0441\u0435",
  serveAllRequests: "\u0412\u044B\u0434\u0430\u0442\u044C \u0432\u0441\u0435",
  undoLabel: "\u0412\u044B\u0434\u0430\u043D \u0433\u043E\u0441\u0442\u044E",
  undo: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C",
  guests: "\u0433\u043E\u0441\u0442",
  dishes: "\u0431\u043B\u044E\u0434",
  inProgressShort: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  closeHint: "\u0427\u0442\u043E\u0431\u044B \u0437\u0430\u043A\u0440\u044B\u0442\u044C:",
  closeActionRequests: "\u043F\u0440\u0438\u043D\u044F\u0442\u044C",
  closeActionNew: "\u043F\u0440\u0438\u043D\u044F\u0442\u044C",
  closeActionReady: "\u0432\u044B\u0434\u0430\u0442\u044C",
  closeActionInProgress: "\u0434\u043E\u0436\u0434\u0430\u0442\u044C\u0441\u044F",
};

export const HALL_CHIP_STYLES = {
  red:   "bg-red-50 border-red-300 text-red-600",
  blue:  "bg-blue-50 border-blue-300 text-blue-600",
  green: "bg-green-50 border-green-300 text-green-600",
  amber: "bg-amber-50 border-amber-300 text-amber-600",
  gray:  "bg-slate-100 border-slate-300 text-slate-500",
};

export function formatCompactMinutes(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return "0\u043C";
  if (totalMinutes < 60) return `${totalMinutes}\u043C`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}\u0447 ${minutes}\u043C` : `${hours}\u0447`;
}

export function formatHallMoney(amount) {
  const value = Number(amount || 0);
  const hasFraction = Math.abs(value % 1) > 0;
  return `${value.toLocaleString("ru-RU", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })} \u20B8`;
}

export function formatClockTime(dateStr) {
  return new Date(safeParseDate(dateStr)).toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" });
}

export function getAgeMinutes(dateStr) {
  return Math.max(0, Math.floor((Date.now() - safeParseDate(dateStr).getTime()) / 60000));
}

export function getUrgencyLevel(ageMin) {
  if (!Number.isFinite(ageMin) || ageMin <= 0) return 'calm';
  if (ageMin >= 6) return 'danger';
  if (ageMin >= 3) return 'warning';
  return 'calm';
}
export const URGENCY_IDENTITY_STYLE = {
  calm:    { background: '#F2F2F7', border: '1.5px solid #D9D9E0' },
  warning: { background: '#FFF1DD' },
  danger:  { background: '#FFE8E5' },
};
export const SCS_CHIP_STYLES = {
  green: { background: '#34c75920', color: '#30a14e' },
  red:   { background: '#ff3b3020', color: '#ff3b30' },
  blue:  { background: '#007aff20', color: '#007aff' },
  gray:  { background: '#f2f2f7',   color: '#8e8e93' },
};
export const SCS_SOLID_CHIP = {
  green: { background: '#34c759', color: '#fff' },
  red:   { background: '#ff3b30', color: '#fff' },
  blue:  { background: '#007aff', color: '#fff' },
};

export function stripTablePrefix(label) {
  if (!label) return "";
  return String(label).replace(/^\s*\u0421\u0442\u043E\u043B\s*/i, "").trim();
}

export function extractGuestMarker(label) {
  if (!label) return null;
  const match = String(label).match(/(\d+)/);
  return match ? match[1] : null;
}

export const isWaiterOpenedTable = (group) => {
  if (group.type !== 'table') return false;
  return group.orders?.some((o) => o.submitter_role === 'waiter') ?? false;
};

export const ROLE_LABELS = {
  partner_staff: "Официант",
  kitchen: "Кухня",
  partner_manager: "Менеджер",
  director: "Директор",
  managing_director: "Управляющий директор",
};

export const DEVICE_ID_STORAGE_KEY = "menuapp_staff_device_id";
export const NOTIF_PREFS_STORAGE_KEY = "menuapp_staff_notif_prefs_v2";
export const POLLING_INTERVAL_KEY = "menuapp_staff_polling_interval";
export const SORT_MODE_KEY = "menuapp_staff_sort_mode";
export const SORT_ORDER_KEY = "menuapp_staff_sort_order";

// P0: Роли с доступом к кабинету
export const CABINET_ACCESS_ROLES = ['director', 'managing_director'];

// V2-05: Table-level status color/style mapping (Sprint A)
export const TABLE_STATUS_STYLES = {
  BILL_REQUESTED: {
    borderClass: 'border-l-4 border-l-violet-500',
    bgClass: 'bg-violet-50',
    badgeClass: 'bg-violet-500 text-white',
    textClass: 'text-slate-900',
    ctaBgClass: 'bg-violet-600 hover:bg-violet-700 text-white',
    label: 'СЧЁТ',
  },
  NEW: {
    borderClass: 'border-l-4 border-l-blue-500',
    bgClass: 'bg-blue-50',
    badgeClass: 'bg-blue-500 text-white',
    textClass: 'text-slate-900',
    ctaBgClass: 'bg-blue-600 hover:bg-blue-700 text-white',
    label: 'НОВЫЙ',
  },
  READY: {
    borderClass: 'border-l-4 border-l-amber-500',
    bgClass: 'bg-amber-50',
    badgeClass: 'bg-amber-500 text-white',
    textClass: 'text-slate-900',
    ctaBgClass: 'bg-amber-600 hover:bg-amber-700 text-white',
    label: 'ГОТОВ',
  },
  ALL_SERVED: {
    borderClass: 'border-l-4 border-l-green-500',
    bgClass: 'bg-green-50',
    badgeClass: 'bg-green-500 text-white',
    textClass: 'text-slate-900',
    ctaBgClass: 'bg-green-600 hover:bg-green-700 text-white',
    label: 'ОБСЛУЖЕНО',
  },
  PREPARING: {
    borderClass: 'border-l-2 border-l-slate-300',
    bgClass: 'bg-slate-50',
    badgeClass: 'bg-slate-400 text-white',
    textClass: 'text-slate-500',
    ctaBgClass: 'bg-slate-600 hover:bg-slate-700 text-white',
    label: 'ГОТОВИТСЯ',
  },
  STALE: {
    borderClass: 'border-l-4 border-l-red-500',
    bgClass: 'bg-red-50',
    badgeClass: 'bg-red-500 text-white',
    textClass: 'text-slate-900',
    ctaBgClass: 'bg-red-600 hover:bg-red-700 text-white',
    label: 'ПРОСРОЧЕН',
  },
};

// V2: Sort priority for Mine tab (0 = highest priority)
export const TABLE_STATUS_SORT_PRIORITY = {
  BILL_REQUESTED: 0,
  STALE: 0,
  NEW: 1,
  READY: 2,
  ALL_SERVED: 3,
  PREPARING: 4,
};

export const ALL_CHANNELS = ["hall", "pickup", "delivery"];
export const ALL_ASSIGN_FILTERS = ["mine", "others", "free"];

export const POLLING_OPTIONS = [
  { value: 5000, label: "5с" },
  { value: 15000, label: "15с" },
  { value: 30000, label: "30с" },
  { value: 60000, label: "60с" },
  { value: 0, label: "Вручную" },
];

export const DEFAULT_POLLING_INTERVAL = 15000;
export const DEFAULT_SORT_MODE = "priority";
export const DEFAULT_SORT_ORDER = "newest";

/* ═══════════════════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════════════════ */

// S404 #519 — canonical v1.5 (S388 audit Final Synth, Bundle 1 LOCKED S393).
// Status fast-path closes T1 INCONCLUSIVE from S395 (B44 SDK throws {status:429}
// without .message; previous shape-blind impl missed 6/13 realistic error shapes).
export function isRateLimitError(error) {
  if (!error) return false;
  if (Number(error?.status ?? error?.code) === 429) return true;
  const msg = String(
    error?.message ??
    error?.detail ??
    error?.error ??
    (typeof error === "string" ? error : "")
  ).toLowerCase();
  return (
    msg.includes("rate limit") ||
    msg.includes("too many") ||
    msg.includes("429")
  );
}

export function shouldRetry(failureCount, error) {
  if (isRateLimitError(error)) return false;
  return failureCount < 2;
}

// SOM-BUG-S270-01: Sequential batch to prevent B44 429 on bulk operations.
export const BATCH_DELAY_MS = 120;
export async function runBatchSequential(items, fn, { delayMs = BATCH_DELAY_MS } = {}) {
  const results = [];
  for (let i = 0; i < items.length; i++) {
    try {
      results.push(await fn(items[i], i));
    } catch (err) {
      results.push({ error: err });
      if (isRateLimitError(err)) break;
    }
    if (i < items.length - 1 && delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return results;
}

// D1-006: Normalize link fields (type-safe: string/number/object/value-object)
export function getLinkId(field) {
  if (field == null) return null; // only null/undefined

  if (typeof field === "string" || typeof field === "number") return String(field);

  if (typeof field === "object") {
    const v = field.id ?? field._id ?? field.value ?? null;

    if (typeof v === "string" || typeof v === "number") return String(v);

    if (v && typeof v === "object") {
      const vv = v.id ?? v._id ?? null;
      if (typeof vv === "string" || typeof vv === "number") return String(vv);
    }
  }

  return null;
}

export function getRecordId(record) {
  return getLinkId(record?.id) || getLinkId(record?._id);
}

export function isRecordForPartner(record, partnerId) {
  return !partnerId || getLinkId(record?.partner) === partnerId;
}

// S658 C1 - Base44 subscription event helpers (realtime-primary).
// F4 (Codex P2): event.data is preferred; event.record is defensive legacy support.
// F2 (Codex P1): dedup uses record-level version timestamps before event timestamps.
export function normalizeBase44Event(rawEvent) {
  const event = rawEvent || {};
  const record = event.data ?? event.record ?? null;
  const rawType = event.type;
  let type;
  if (rawType === "create" || rawType === "created") type = "created";
  else if (rawType === "update" || rawType === "updated") type = "updated";
  else if (rawType === "delete" || rawType === "deleted") type = "deleted";
  else type = rawType || "unknown";
  const recordId = getRecordId(record) || getLinkId(event.id);
  const timestamp = getEventVersionTimestamp(event, record);
  return { type, record, recordId, timestamp, raw: event };
}

export function getEventVersionTimestamp(event, record) {
  const recordVersion =
    record?.updated_date ??
    record?.updated_at ??
    record?.modified_date ??
    record?.created_date ??
    record?.created_at ??
    null;
  if (recordVersion != null) {
    if (typeof recordVersion === "number") return recordVersion;
    const parsed = Date.parse(recordVersion);
    if (!Number.isNaN(parsed)) return parsed;
  }

  const eventLevel = event?.timestamp ?? event?.ts ?? null;
  if (eventLevel != null) {
    if (typeof eventLevel === "number") return eventLevel;
    const parsed = Date.parse(eventLevel);
    if (!Number.isNaN(parsed)) return parsed;
  }

  return Date.now();
}

export function applySubscribedRecord(records, rawEvent, shouldKeepRecord) {
  const currentRecords = Array.isArray(records) ? records : [];
  const event = normalizeBase44Event(rawEvent);
  if (!event.recordId) return currentRecords;

  const existingIndex = currentRecords.findIndex(
    (item) => getRecordId(item) === event.recordId
  );

  if (event.type === "deleted") {
    if (existingIndex === -1) return currentRecords;
    return currentRecords.filter((item) => getRecordId(item) !== event.recordId);
  }

  if (!event.record) return currentRecords;

  if (!shouldKeepRecord(event.record)) {
    if (existingIndex === -1) return currentRecords;
    return currentRecords.filter((item) => getRecordId(item) !== event.recordId);
  }

  if (existingIndex === -1) return [event.record, ...currentRecords];

  return currentRecords.map((item, index) =>
    index === existingIndex ? { ...item, ...event.record } : item
  );
}

export function getSubscriptionCleanup(subscription) {
  if (typeof subscription === "function") return subscription;
  if (typeof subscription?.unsubscribe === "function") {
    return () => subscription.unsubscribe();
  }
  return null;
}

export function shouldProcessSubscriptionEvent(lastSeenMap, entityName, event) {
  if (!event.recordId) return false;
  const key = `${entityName}:${event.recordId}`;
  const prev = lastSeenMap.get(key);
  if (!prev) {
    lastSeenMap.set(key, { type: event.type, timestamp: event.timestamp });
    return true;
  }
  if (event.timestamp < prev.timestamp) return false;
  if (event.timestamp === prev.timestamp && event.type === "deleted" && prev.type === "deleted") {
    return false;
  }
  lastSeenMap.set(key, { type: event.type, timestamp: event.timestamp });
  return true;
}

// SOM-S256-02 (#293): Counts unique guests across orders.
// null/undefined guest collapses into one bucket via Set semantics.
export const uniqueGuests = (orders) => new Set(orders.map(o => getLinkId(o.guest))).size;

export function getAssignee(order) {
  return order.assignee || null;
}

export function getAssigneeId(order) {
  return getLinkId(order.assignee);
}

export function isOrderFree(order) {
  return !getLinkId(order.assignee);
}

export function isOrderMine(order, effectiveUserId) {
  if (!effectiveUserId) return false;
  const assigneeId = getAssigneeId(order);
  if (!assigneeId) return false;
  return assigneeId === effectiveUserId;
}

export function safeParseDate(dateStr) {
  if (!dateStr) return new Date();
  try {
    const safe = !String(dateStr).endsWith("Z") ? `${dateStr}Z` : dateStr;
    const d = new Date(safe);
    if (isNaN(d.getTime())) return new Date();
    return d;
  } catch {
    return new Date();
  }
}

/**
 * Calculate when current shift started based on working_hours
 * @param {Object} workingHours - partner.working_hours object
 * @returns {Date} - shift start datetime
 */
export function getShiftStartTime(workingHours) {
  const FALLBACK_HOURS = 12;
  const now = new Date();

  // No working hours → fallback to start of today
  if (!workingHours || typeof workingHours !== 'object') {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    return startOfToday;
  }

  const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayIndex = now.getDay(); // 0=Sun, 1=Mon, ...
  const todayKey = dayKeys[todayIndex];
  const yesterdayKey = dayKeys[(todayIndex + 6) % 7];

  const todayHours = workingHours[todayKey];
  const yesterdayHours = workingHours[yesterdayKey];

  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // Parse time string "HH:MM" to minutes since midnight
  const parseTime = (timeStr) => {
    if (!timeStr) return null;
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  // Check if we're still in yesterday's overnight shift
  if (yesterdayHours?.active) {
    const yOpen = parseTime(yesterdayHours.open);
    const yClose = parseTime(yesterdayHours.close);

    // Overnight shift: close < open (e.g., 01:29 < 10:00)
    if (yClose !== null && yOpen !== null && yClose < yOpen) {
      // We're in overnight portion if now < close time
      if (nowMinutes < yClose) {
        // Shift started yesterday at open time
        const shiftStart = new Date(now);
        shiftStart.setDate(shiftStart.getDate() - 1);
        shiftStart.setHours(Math.floor(yOpen / 60), yOpen % 60, 0, 0);
        return shiftStart;
      }
    }
  }

  // Check today's shift
  if (todayHours?.active) {
    const tOpen = parseTime(todayHours.open);

    if (tOpen !== null && nowMinutes >= tOpen) {
      // Shift started today at open time
      const shiftStart = new Date(now);
      shiftStart.setHours(Math.floor(tOpen / 60), tOpen % 60, 0, 0);
      return shiftStart;
    }
  }

  // Before today's opening: find most recent shift start
  // Check yesterday's opening
  if (yesterdayHours?.active) {
    const yOpen = parseTime(yesterdayHours.open);
    if (yOpen !== null) {
      const shiftStart = new Date(now);
      shiftStart.setDate(shiftStart.getDate() - 1);
      shiftStart.setHours(Math.floor(yOpen / 60), yOpen % 60, 0, 0);
      return shiftStart;
    }
  }

  // Fallback: start of today
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  return startOfToday;
}


export function formatRelativeTime(dateStr) {
  const date = safeParseDate(dateStr);
  return formatDistanceToNow(date, { addSuffix: true, locale: ru });
}

export function genDeviceId() {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID();
  } catch { /* ignore */ }
  return `dev_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

// RF-1 Bundle 5 (S436): 10 storage functions below now delegate to canonical
// helpers @/components/_shared/storage/safeStorage (imported above). Function
// names + signatures preserved — all callsites unchanged.

export function getOrCreateDeviceId() {
  const existing = getString(DEVICE_ID_STORAGE_KEY, null);
  if (existing) return existing;
  const id = genDeviceId();
  setString(DEVICE_ID_STORAGE_KEY, id);
  return id;
}

export function loadNotifPrefs() {
  const defaults = { enabled: true, sound: false, vibrate: true, system: false };
  const stored = getJSON(NOTIF_PREFS_STORAGE_KEY, null);
  return stored ? { ...defaults, ...stored } : defaults;
}

export function saveNotifPrefs(prefs) {
  setJSON(NOTIF_PREFS_STORAGE_KEY, prefs);
}

export function loadPollingInterval() {
  const raw = getString(POLLING_INTERVAL_KEY, null, { storage: "session" });
  if (!raw) return DEFAULT_POLLING_INTERVAL;
  const val = parseInt(raw, 10);
  if (POLLING_OPTIONS.some((o) => o.value === val)) return val;
  return DEFAULT_POLLING_INTERVAL;
}

export function savePollingInterval(val) {
  setString(POLLING_INTERVAL_KEY, String(val), { storage: "session" });
}

export function loadSortMode() {
  const raw = getString(SORT_MODE_KEY, null, { storage: "session" });
  if (raw === "priority" || raw === "time") return raw;
  return DEFAULT_SORT_MODE;
}

export function saveSortMode(val) {
  setString(SORT_MODE_KEY, val, { storage: "session" });
}

export function loadSortOrder() {
  const raw = getString(SORT_ORDER_KEY, null, { storage: "session" });
  if (raw === "newest" || raw === "oldest") return raw;
  return DEFAULT_SORT_ORDER;
}

export function saveSortOrder(val) {
  setString(SORT_ORDER_KEY, val, { storage: "session" });
}

export function getMyTablesKey(userIdOrToken) {
  return `staff_my_tables_${userIdOrToken || "anon"}`;
}

export function loadMyTables(userIdOrToken) {
  return getJSON(getMyTablesKey(userIdOrToken), []);
}

export function saveMyTables(userIdOrToken, tables) {
  setJSON(getMyTablesKey(userIdOrToken), tables);
}

export function tryVibrate(enabled) {
  if (!enabled) return;
  try {
    if (navigator?.vibrate) navigator.vibrate(60);
  } catch { /* ignore */ }
}

export function createBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const ctx = new AudioCtx();
    return {
      ctx,
      play: () => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = 880;
        g.gain.value = 0.03;
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.08);
      },
      resume: async () => {
        try {
          if (ctx.state === "suspended") await ctx.resume();
        } catch { /* ignore */ }
      },
    };
  } catch {
    return null;
  }
}

export function canUseNotifications() {
  try {
    return typeof Notification !== "undefined";
  } catch {
    return false;
  }
}

export function clearAllStaffData() {
  try {
    localStorage.removeItem(DEVICE_ID_STORAGE_KEY);
    localStorage.removeItem(NOTIF_PREFS_STORAGE_KEY);
    sessionStorage.removeItem(POLLING_INTERVAL_KEY);
    sessionStorage.removeItem(SORT_MODE_KEY);
    sessionStorage.removeItem(SORT_ORDER_KEY);
    // Clear all staff_my_tables_* keys
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('staff_my_tables_')) {
        localStorage.removeItem(key);
      }
    });
  } catch { /* ignore */ }
}

/**
 * Фильтрует этапы по каналу заказа (ORD-001, ORD-003)
 * @param {Object} order - заказ с order_type
 * @param {Array} stages - все этапы партнёра (sorted)
 * @returns {Array} - отфильтрованные этапы
 */
export function getStagesForOrder(order, stages) {
  if (!order?.order_type || !stages?.length) return stages || [];

  const filtered = stages.filter(stage => {
    switch (order.order_type) {
      case 'hall':
        return stage.enabled_hall !== false; // default true
      case 'pickup':
        return stage.enabled_pickup !== false;
      case 'delivery':
        return stage.enabled_delivery !== false;
      default:
        return true;
    }
  });

  // P0-1: Normalize stage_id before comparison
  const orderStageId = getLinkId(order.stage_id);

  // Edge case: если текущий этап не попал в список — добавить его
  if (orderStageId) {
    const currentStage = stages.find(s => getLinkId(s.id) === orderStageId);
    if (currentStage && !filtered.find(s => getLinkId(s.id) === getLinkId(currentStage.id))) {
      filtered.push(currentStage);
      filtered.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    }
  }

  return filtered;
}

// V2-05: Compute table-level status from group orders + service requests
export function computeTableStatus(group, activeRequests, getStatusConfig) {
  const orders = group.orders.filter(o => o.status !== 'cancelled');

  // 1. Bill request check (table groups only, highest priority)
  if (group.type === 'table') {
    const tableRequests = (activeRequests || []).filter(
      r => getLinkId(r.table) === group.id
    );
    const hasBillRequest = tableRequests.some(r => r.request_type === 'bill');
    if (hasBillRequest) return 'BILL_REQUESTED';
    if (tableRequests.length > 0 && orders.length === 0) return 'NEW';
  }

  if (orders.length === 0) return 'ALL_SERVED';

  // 2. Any order needs accepting (first stage)? — takes priority over STALE
  // v3.6.0: Moved before STALE so new orders clear ПРОСРОЧЕН label
  if (orders.some(o => getStatusConfig(o).isFirstStage)) return 'NEW';

  // 3. STALE: all orders have no assignee and oldest is >3 min (Free tab signal)
  const allFree = orders.every(o => !getLinkId(o.assignee));
  if (allFree) {
    const oldest = Math.min(...orders.map(o => safeParseDate(o.created_date).getTime()));
    if (Date.now() - oldest > 3 * 60 * 1000) return 'STALE';
  }

  // 4. All orders at finish stage → waiter should close the table
  if (orders.every(o => getStatusConfig(o).isFinishStage)) return 'ALL_SERVED';

  // 5. Some orders at finish stage (food ready, needs serving)
  if (orders.some(o => getStatusConfig(o).isFinishStage)) return 'READY';

  // 6. All in middle stages (kitchen working)
  return 'PREPARING';
}


/* ═══════════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS
═══════════════════════════════════════════════════════════════════════════ */
// pluralRu moved to @/components/_shared/i18n/pluralizeRu (RF-1 Bundle 4, S434)
// Imported as `pluralRu` alias above to preserve callsite signatures.
