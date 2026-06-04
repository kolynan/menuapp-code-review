import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Plus,
  ShoppingBag,
  Truck,
  User,
  Utensils,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getGuestDisplayName } from "@/components/sessionHelpers";
import { pluralizeRu as pluralRu } from "@/components/_shared/i18n/pluralizeRu";
import {
  buildOrderItemsStateMap,
  getOrderRecordId,
  loadOrderItemsForOrders,
  ORDER_ITEM_LOAD_TIMEOUT_MS,
} from "@/components/staffOrdersMobile/orderItemHelpers";

const TYPE_THEME = {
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

const REQUEST_TYPE_LABELS = {
  call_waiter:
    "\u041F\u043E\u0437\u0432\u0430\u0442\u044C \u043E\u0444\u0438\u0446\u0438\u0430\u043D\u0442\u0430",
  bill: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0447\u0451\u0442",
  napkins:
    "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0430\u043B\u0444\u0435\u0442\u043A\u0438",
  menu: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u043C\u0435\u043D\u044E",
  other:
    "\u0414\u0440\u0443\u0433\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441",
};

const HALL_UI_TEXT = {
  requests: "\u0417\u0410\u041F\u0420\u041E\u0421\u042B",
  requestsShort: "\u0417\u0430\u043F\u0440\u043E\u0441\u044B",
  new: "\u041D\u041E\u0412\u042B\u0415",
  newShort: "\u041D\u043E\u0432\u044B\u0435",
  ready: "\u0413\u041E\u0422\u041E\u0412\u041E",
  readyShort: "\u0412\u044B\u0434\u0430\u0442\u044C",
  inProgress: "\u0412 \u0420\u0410\u0411\u041E\u0422\u0415",
  served: "\u0412\u042B\u0414\u0410\u041D\u041E",
  sessionScope: "\u0417\u0410 \u0421\u0415\u0421\u0421\u0418\u042E",
  sessionScopeInline: "\u0437\u0430 \u0441\u0435\u0441\u0441\u0438\u044E",
  bill: "\u0421\u0427\u0401\u0422",
  total: "\u0418\u0442\u043E\u0433\u043E",
  remaining: "\u041A \u043E\u043F\u043B\u0430\u0442\u0435",
  paid: "\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E",
  markPaid:
    "\u041E\u0442\u043C\u0435\u0442\u0438\u0442\u044C \u043E\u043F\u043B\u0430\u0447\u0435\u043D\u043D\u044B\u043C",
  markingPaid: "\u041E\u0442\u043C\u0435\u0447\u0430\u0435\u043C...",
  done: "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E",
  stuck: "\u0417\u0430\u0441\u0442\u0440\u044F\u043B",
  accept: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C",
  acceptAll: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0432\u0441\u0435",
  serve: "\u0412\u044B\u0434\u0430\u0442\u044C",
  serveAll: "\u0412\u044B\u0434\u0430\u0442\u044C \u0432\u0441\u0435",
  show: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C",
  hide: "\u0421\u043A\u0440\u044B\u0442\u044C",
  collapse: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
  closeTable:
    "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u043E\u043B",
  loading: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430...",
  emptyItems:
    "\u041F\u043E\u0437\u0438\u0446\u0438\u0438 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B",
  itemLoadError:
    "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043F\u043E\u0437\u0438\u0446\u0438\u0438",
  unnamedItem:
    "\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u0431\u0435\u0437 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F",
  noActions:
    "\u041D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
  otherTableTitle: "\u0427\u0443\u0436\u043E\u0439 \u0441\u0442\u043E\u043B",
  otherTableHint:
    "\u0417\u0430\u043A\u0440\u0435\u043F\u043B\u0451\u043D \u0437\u0430 \u0434\u0440\u0443\u0433\u0438\u043C \u0441\u043E\u0442\u0440\u0443\u0434\u043D\u0438\u043A\u043E\u043C",
  requestsBlocker:
    "\u0415\u0441\u0442\u044C \u043D\u0435\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0437\u0430\u043F\u0440\u043E\u0441\u044B",
  newBlocker:
    "\u0415\u0441\u0442\u044C \u043D\u043E\u0432\u044B\u0435 \u0431\u043B\u044E\u0434\u0430",
  inProgressBlocker:
    "\u0415\u0441\u0442\u044C \u0431\u043B\u044E\u0434\u0430 \u0432 \u0440\u0430\u0431\u043E\u0442\u0435",
  readyBlocker:
    "\u0415\u0441\u0442\u044C \u0431\u043B\u044E\u0434\u0430 \u0432 \u0441\u0435\u043A\u0446\u0438\u0438 \u00AB\u0413\u043E\u0442\u043E\u0432\u043E\u00BB",
  acceptRequest: "\u041F\u0440\u0438\u043D\u044F\u0442\u044C",
  serveRequest: "\u0412\u044B\u0434\u0430\u0442\u044C",
  acceptAllRequests:
    "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0432\u0441\u0435",
  serveAllRequests: "\u0412\u044B\u0434\u0430\u0442\u044C \u0432\u0441\u0435",
  undoLabel: "\u0412\u044B\u0434\u0430\u043D \u0433\u043E\u0441\u0442\u044E",
  undo: "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C",
  guests: "\u0433\u043E\u0441\u0442",
  dishes: "\u0431\u043B\u044E\u0434",
  addDish: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0431\u043B\u044E\u0434\u043E",
  addDishToTable:
    "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0431\u043B\u044E\u0434\u043E \u043A \u0441\u0442\u043E\u043B\u0443",
  inProgressShort: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
  closeHint:
    "\u0427\u0442\u043E\u0431\u044B \u0437\u0430\u043A\u0440\u044B\u0442\u044C:",
  closeActionRequests: "\u043F\u0440\u0438\u043D\u044F\u0442\u044C",
  closeActionNew: "\u043F\u0440\u0438\u043D\u044F\u0442\u044C",
  closeActionReady: "\u0432\u044B\u0434\u0430\u0442\u044C",
  closeActionInProgress:
    "\u0434\u043E\u0436\u0434\u0430\u0442\u044C\u0441\u044F",
};

const HALL_CHIP_STYLES = {
  red: "bg-red-50 border-red-300 text-red-600",
  blue: "bg-blue-50 border-blue-300 text-blue-600",
  green: "bg-green-50 border-green-300 text-green-600",
  amber: "bg-amber-50 border-amber-300 text-amber-600",
  gray: "bg-slate-100 border-slate-300 text-slate-500",
};
const STUCK_ORDER_THRESHOLD_MIN = 30;

const TABLE_STATUS_STYLES = {
  BILL_REQUESTED: {
    borderClass: "border-l-4 border-l-violet-500",
    bgClass: "bg-violet-50",
    badgeClass: "bg-violet-500 text-white",
    textClass: "text-slate-900",
    ctaBgClass: "bg-violet-600 hover:bg-violet-700 text-white",
    label: "СЧЁТ",
  },
  NEW: {
    borderClass: "border-l-4 border-l-blue-500",
    bgClass: "bg-blue-50",
    badgeClass: "bg-blue-500 text-white",
    textClass: "text-slate-900",
    ctaBgClass: "bg-blue-600 hover:bg-blue-700 text-white",
    label: "НОВЫЙ",
  },
  READY: {
    borderClass: "border-l-4 border-l-amber-500",
    bgClass: "bg-amber-50",
    badgeClass: "bg-amber-500 text-white",
    textClass: "text-slate-900",
    ctaBgClass: "bg-amber-600 hover:bg-amber-700 text-white",
    label: "ГОТОВ",
  },
  ALL_SERVED: {
    borderClass: "border-l-4 border-l-green-500",
    bgClass: "bg-green-50",
    badgeClass: "bg-green-500 text-white",
    textClass: "text-slate-900",
    ctaBgClass: "bg-green-600 hover:bg-green-700 text-white",
    label: "ОБСЛУЖЕНО",
  },
  PREPARING: {
    borderClass: "border-l-2 border-l-slate-300",
    bgClass: "bg-slate-50",
    badgeClass: "bg-slate-400 text-white",
    textClass: "text-slate-500",
    ctaBgClass: "bg-slate-600 hover:bg-slate-700 text-white",
    label: "ГОТОВИТСЯ",
  },
  STALE: {
    borderClass: "border-l-4 border-l-red-500",
    bgClass: "bg-red-50",
    badgeClass: "bg-red-500 text-white",
    textClass: "text-slate-900",
    ctaBgClass: "bg-red-600 hover:bg-red-700 text-white",
    label: "ПРОСРОЧЕН",
  },
};

function formatCompactMinutes(totalMinutes) {
  if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return "0\u043C";
  if (totalMinutes < 60) return `${totalMinutes}\u043C`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}\u0447 ${minutes}\u043C` : `${hours}\u0447`;
}

function formatHallMoney(amount) {
  const value = Number(amount || 0);
  const hasFraction = Math.abs(value % 1) > 0;
  return `${value.toLocaleString("ru-RU", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })} \u20B8`;
}

function formatClockTime(dateStr) {
  return new Date(safeParseDate(dateStr)).toLocaleTimeString("ru", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getAgeMinutes(dateStr) {
  return Math.max(
    0,
    Math.floor((Date.now() - safeParseDate(dateStr).getTime()) / 60000),
  );
}

function getUrgencyLevel(ageMin) {
  if (!Number.isFinite(ageMin) || ageMin <= 0) return "calm";
  if (ageMin >= 6) return "danger";
  if (ageMin >= 3) return "warning";
  return "calm";
}
const URGENCY_IDENTITY_STYLE = {
  calm: { background: "#F2F2F7", border: "1.5px solid #D9D9E0" },
  warning: { background: "#FFF1DD" },
  danger: { background: "#FFE8E5" },
};
const SCS_CHIP_STYLES = {
  green: { background: "#34c75920", color: "#30a14e" },
  red: { background: "#ff3b3020", color: "#ff3b30" },
  blue: { background: "#007aff20", color: "#007aff" },
  gray: { background: "#f2f2f7", color: "#8e8e93" },
};
const SCS_SOLID_CHIP = {
  green: { background: "#34c759", color: "#fff" },
  red: { background: "#ff3b30", color: "#fff" },
  blue: { background: "#007aff", color: "#fff" },
};

function stripTablePrefix(label) {
  if (!label) return "";
  return String(label)
    .replace(/^\s*\u0421\u0442\u043E\u043B\s*/i, "")
    .trim();
}

function extractGuestMarker(label) {
  if (!label) return null;
  const match = String(label).match(/(\d+)/);
  return match ? match[1] : null;
}

const isWaiterOpenedTable = (group) => {
  if (group.type !== "table") return false;
  return group.orders?.some((o) => o.submitter_role === "waiter") ?? false;
};

function isRateLimitError(error) {
  if (!error) return false;
  if (Number(error?.status ?? error?.code) === 429) return true;
  const msg = String(
    error?.message ??
      error?.detail ??
      error?.error ??
      (typeof error === "string" ? error : ""),
  ).toLowerCase();
  return (
    msg.includes("rate limit") ||
    msg.includes("too many") ||
    msg.includes("429")
  );
}

function shouldRetry(failureCount, error) {
  if (isRateLimitError(error)) return false;
  return failureCount < 2;
}

// SOM-BUG-S270-01: Sequential batch to prevent B44 429 on bulk operations.
const BATCH_DELAY_MS = 120;
async function runBatchSequential(
  items,
  fn,
  { delayMs = BATCH_DELAY_MS } = {},
) {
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
function getLinkId(field) {
  if (field == null) return null; // only null/undefined

  if (typeof field === "string" || typeof field === "number")
    return String(field);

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

// SOM-S256-02 (#293): Counts unique guests across orders.
// null/undefined guest collapses into one bucket via Set semantics.
const uniqueGuests = (orders) =>
  new Set(orders.map((o) => getLinkId(o.guest))).size;

function getAssignee(order) {
  return order.assignee || null;
}

function getAssigneeId(order) {
  return getLinkId(order.assignee);
}

function isOrderFree(order) {
  return !getLinkId(order.assignee);
}

function isOrderMine(order, effectiveUserId) {
  if (!effectiveUserId) return false;
  const assigneeId = getAssigneeId(order);
  if (!assigneeId) return false;
  return assigneeId === effectiveUserId;
}

function safeParseDate(dateStr) {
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

// V2-05: Compute table-level status from group orders + service requests
function computeTableStatus(group, activeRequests, getStatusConfig) {
  const orders = group.orders.filter((o) => o.status !== "cancelled");

  // 1. Bill request check (table groups only, highest priority)
  if (group.type === "table") {
    const tableRequests = (activeRequests || []).filter(
      (r) => getLinkId(r.table) === group.id,
    );
    const hasBillRequest = tableRequests.some((r) => r.request_type === "bill");
    if (hasBillRequest) return "BILL_REQUESTED";
    if (tableRequests.length > 0 && orders.length === 0) return "NEW";
  }

  if (orders.length === 0) return "ALL_SERVED";

  // 2. Any order needs accepting (first stage)? — takes priority over STALE
  // v3.6.0: Moved before STALE so new orders clear ПРОСРОЧЕН label
  if (orders.some((o) => getStatusConfig(o).isFirstStage)) return "NEW";

  // 3. STALE: all orders have no assignee and oldest is >3 min (Free tab signal)
  const allFree = orders.every((o) => !getLinkId(o.assignee));
  if (allFree) {
    const oldest = Math.min(
      ...orders.map((o) => safeParseDate(o.created_date).getTime()),
    );
    if (Date.now() - oldest > 3 * 60 * 1000) return "STALE";
  }

  // 4. All orders at finish stage → waiter should close the table
  if (orders.every((o) => getStatusConfig(o).isFinishStage))
    return "ALL_SERVED";

  // 5. Some orders at finish stage (food ready, needs serving)
  if (orders.some((o) => getStatusConfig(o).isFinishStage)) return "READY";

  // 6. All in middle stages (kitchen working)
  return "PREPARING";
}

export default function OrderGroupCard({
  group,
  isExpanded,
  onToggleExpand,
  isHighlighted,
  isFavorite,
  onToggleFavorite,
  getStatusConfig,
  guestsMap,
  effectiveUserId,
  onMutate,
  onCloseTable,
  onMarkTablePaid,
  isMarkingPaid = false,
  overdueMinutes,
  notifiedOrderIds,
  onClearNotified,
  tableMap,
  activeRequests,
  onCloseAllOrders,
  onCloseRequest,
  onBatchCloseRequestAsync = () => Promise.resolve(),
  orderStages = [],
  setUndoToast,
  undoToast,
  staffName,
  isRequestPending,
  onAddDishToTable,
}) {
  const queryClient = useQueryClient();
  const tableId = group.type === "table" ? group.id : null;
  const tableData = tableId ? tableMap[tableId] : null;
  const tableStatus = computeTableStatus(
    group,
    activeRequests,
    getStatusConfig,
  );
  const style =
    TABLE_STATUS_STYLES[tableStatus] || TABLE_STATUS_STYLES.PREPARING;
  const isWaiterOpened = isWaiterOpenedTable(group);
  const isCurrentOpenSession =
    group.type === "table" &&
    !!group.openSessionId &&
    group.sessionId === group.openSessionId;
  const currentTableSessionId =
    group.type === "table" ? getLinkId(group.sessionId) : null;

  const workOrders = useMemo(
    () =>
      group.orders.filter(
        (order) => !["served", "closed", "cancelled"].includes(order.status),
      ),
    [group.orders],
  );
  const newOrders = useMemo(
    () => workOrders.filter((order) => getStatusConfig(order).isFirstStage),
    [workOrders, getStatusConfig],
  );
  const readyOrders = useMemo(
    () =>
      workOrders.filter((order) => {
        const config = getStatusConfig(order);
        return !config.isFirstStage && config.isFinishStage;
      }),
    [workOrders, getStatusConfig],
  );
  const inProgressOrders = useMemo(
    () =>
      workOrders.filter((order) => {
        const config = getStatusConfig(order);
        return !config.isFirstStage && !config.isFinishStage;
      }),
    [workOrders, getStatusConfig],
  );

  const subGroups = useMemo(() => {
    const bucket = {};
    inProgressOrders.forEach((order) => {
      const sid = getLinkId(order.stage_id) || "__null__";
      if (!bucket[sid]) bucket[sid] = [];
      bucket[sid].push(order);
    });

    const getStageIndex = (sid) => {
      if (sid === "__null__") return Number.MAX_SAFE_INTEGER;
      const index = orderStages.findIndex(
        (stage) => getLinkId(stage.id) === sid,
      );
      return index >= 0 ? index : Number.MAX_SAFE_INTEGER - 1;
    };

    return Object.entries(bucket)
      .map(([sid, orders]) => ({
        sid,
        orders,
        cfg: getStatusConfig(orders[0]),
      }))
      .sort((a, b) => getStageIndex(a.sid) - getStageIndex(b.sid));
  }, [getStatusConfig, inProgressOrders, orderStages]);

  const groupOrderIds = group.orders.map(getOrderRecordId).filter(Boolean);
  const groupOrderIdsKey = groupOrderIds.join("|");
  const [activeItemsTimedOut, setActiveItemsTimedOut] = useState(false);
  const groupItemsQuery = useQuery({
    queryKey: ["orderItems", "group", groupOrderIds],
    queryFn: () => loadOrderItemsForOrders(groupOrderIds),
    staleTime: 60000,
    retry: false,
    enabled: isExpanded && groupOrderIds.length > 0,
  });

  const { data: servedOrders = [] } = useQuery({
    queryKey: ["servedOrders", group.id, currentTableSessionId],
    queryFn: () =>
      base44.entities.Order.filter({
        table: group.id,
        table_session: currentTableSessionId,
        status: "served",
      }),
    enabled: isExpanded && group.type === "table" && !!currentTableSessionId,
    staleTime: 30000,
  });

  const [billExpanded, setBillExpanded] = useState(false);
  const [inProgressExpanded, setInProgressExpanded] = useState(true);
  const [expandedSubGroups, setExpandedSubGroups] = useState({});
  const [servedExpanded, setServedExpanded] = useState(false);
  const [ownerHintVisible, setOwnerHintVisible] = useState(false);
  const ownerHintTimerRef = useRef(null);
  const requestsSectionRef = useRef(null);
  const newSectionRef = useRef(null);
  const inProgressSectionRefs = useRef({});
  const readySectionRef = useRef(null);

  const scrollToSection = useCallback((kind, sid) => {
    if (kind === "inProgress" && sid && inProgressSectionRefs.current[sid]) {
      inProgressSectionRefs.current[sid].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
      return;
    }
    const refMap = {
      requests: requestsSectionRef,
      new: newSectionRef,
      ready: readySectionRef,
    };
    const ref = refMap[kind];
    if (ref?.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, []);

  const servedOrderIds = servedOrders.map(getOrderRecordId).filter(Boolean);
  const servedOrderIdsKey = servedOrderIds.join("|");
  const [servedItemsTimedOut, setServedItemsTimedOut] = useState(false);
  const servedItemsQuery = useQuery({
    queryKey: ["orderItems", "servedGroup", group.id, servedOrderIds],
    queryFn: () => loadOrderItemsForOrders(servedOrderIds),
    staleTime: 60000,
    retry: false,
    enabled:
      isExpanded &&
      servedExpanded &&
      group.type === "table" &&
      servedOrderIds.length > 0,
  });

  useEffect(() => {
    if (
      !isExpanded ||
      groupOrderIds.length === 0 ||
      groupItemsQuery.isSuccess ||
      groupItemsQuery.isError
    ) {
      setActiveItemsTimedOut(false);
      return;
    }
    setActiveItemsTimedOut(false);
    const timerId = setTimeout(
      () => setActiveItemsTimedOut(true),
      ORDER_ITEM_LOAD_TIMEOUT_MS + 1000,
    );
    return () => clearTimeout(timerId);
  }, [
    groupItemsQuery.isError,
    groupItemsQuery.isSuccess,
    groupOrderIds.length,
    groupOrderIdsKey,
    isExpanded,
  ]);

  useEffect(() => {
    const enabled =
      isExpanded &&
      servedExpanded &&
      group.type === "table" &&
      servedOrderIds.length > 0;
    if (!enabled || servedItemsQuery.isSuccess || servedItemsQuery.isError) {
      setServedItemsTimedOut(false);
      return;
    }
    setServedItemsTimedOut(false);
    const timerId = setTimeout(
      () => setServedItemsTimedOut(true),
      ORDER_ITEM_LOAD_TIMEOUT_MS + 1000,
    );
    return () => clearTimeout(timerId);
  }, [
    group.type,
    isExpanded,
    servedExpanded,
    servedItemsQuery.isError,
    servedItemsQuery.isSuccess,
    servedOrderIds.length,
    servedOrderIdsKey,
  ]);

  useEffect(
    () => () =>
      ownerHintTimerRef.current && clearTimeout(ownerHintTimerRef.current),
    [],
  );

  useEffect(() => {
    if (!inProgressExpanded) {
      setExpandedSubGroups({});
      return;
    }
    if (subGroups.length > 0) {
      setExpandedSubGroups((prev) =>
        Object.keys(prev).length > 0 ? prev : { [subGroups[0].sid]: true },
      );
    }
  }, [inProgressExpanded, subGroups]);

  const itemsByOrder = useMemo(() => {
    return buildOrderItemsStateMap(
      group.orders,
      groupItemsQuery,
      isExpanded && groupOrderIds.length > 0,
      activeItemsTimedOut,
    );
  }, [
    activeItemsTimedOut,
    group.orders,
    groupItemsQuery,
    groupOrderIds.length,
    isExpanded,
  ]);

  const servedItemsByOrder = useMemo(() => {
    return buildOrderItemsStateMap(
      servedOrders,
      servedItemsQuery,
      isExpanded &&
        servedExpanded &&
        group.type === "table" &&
        servedOrderIds.length > 0,
      servedItemsTimedOut,
    );
  }, [
    group.type,
    isExpanded,
    servedExpanded,
    servedItemsQuery,
    servedItemsTimedOut,
    servedOrderIds.length,
    servedOrders,
  ]);

  const oldestOrderTs = useMemo(() => {
    if (!group.orders.length) return null;
    return Math.min(
      ...group.orders.map((order) =>
        safeParseDate(order.created_date).getTime(),
      ),
    );
  }, [group.orders]);
  const elapsedMin = oldestOrderTs
    ? Math.max(0, Math.floor((Date.now() - oldestOrderTs) / 60000))
    : 0;
  const elapsedLabel = formatCompactMinutes(elapsedMin);
  const isOverdue = newOrders.length > 0 && elapsedMin > (overdueMinutes || 10);

  const tableRequests = useMemo(() => {
    if (group.type !== "table") return [];
    return (activeRequests || []).filter(
      (request) => getLinkId(request.table) === group.id,
    );
  }, [activeRequests, group.id, group.type]);

  const hasBillRequest = tableRequests.some(
    (request) => request.request_type === "bill",
  );
  const channelType = group.type === "table" ? "hall" : group.type;
  const channelConfig = TYPE_THEME[channelType] || TYPE_THEME.hall;
  const ChannelIcon = channelConfig.icon;
  const identifier = useMemo(() => {
    if (group.type === "table") {
      if (tableData?.name) {
        return String(tableData.name).startsWith("\u0421\u0442\u043E\u043B")
          ? tableData.name
          : `\u0421\u0442\u043E\u043B ${tableData.name}`;
      }
      return group.displayName;
    }
    const order = group.orders[0];
    const prefix =
      group.type === "pickup" ? "\u0421\u0412" : "\u0414\u041E\u0421";
    return `\u0417\u0430\u043A\u0430\u0437 ${prefix}-${order?.order_number || order?.id?.slice(-3) || "???"}`;
  }, [group.displayName, group.orders, group.type, tableData?.name]);
  const compactTableLabel =
    stripTablePrefix(identifier) || group.displayName || "?";
  const statusLabel =
    group.type === "table"
      ? style.label
      : group.orders[0]
        ? getStatusConfig(group.orders[0]).label
        : "";
  const contactInfo =
    group.type !== "table"
      ? (() => {
          const order = group.orders[0];
          return order
            ? {
                name: order.client_name,
                phone: order.client_phone,
                address: order.delivery_address,
              }
            : null;
        })()
      : null;

  const batchInFlightRef = useRef(false);
  const [batchInFlight, setBatchInFlight] = useState(false);

  const advanceMutation = useMutation({
    mutationFn: ({ id, payload }) => base44.entities.Order.update(id, payload),
    onMutate: async ({ id, payload }) => {
      if (onMutate) onMutate(id, payload.status || payload.stage_id);
      await queryClient.cancelQueries({ queryKey: ["orders"] });
      const prev = queryClient.getQueriesData({ queryKey: ["orders"] });
      queryClient.setQueriesData({ queryKey: ["orders"] }, (old) =>
        Array.isArray(old)
          ? old.map((row) => (row.id === id ? { ...row, ...payload } : row))
          : old,
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev)
        ctx.prev.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: (_data, _err, vars) => {
      if (vars?.__batch) return;
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["servedOrders", group.id] });
    },
  });

  const buildAdvancePayload = useCallback(
    (order) => {
      const config = getStatusConfig(order);
      const payload = {};
      if (config.nextStageId) {
        payload.stage_id = config.nextStageId;
        if (config.derivedNextStatus) payload.status = config.derivedNextStatus;
      } else if (config.nextStatus) {
        payload.status = config.nextStatus;
      } else if (config.isFinishStage) {
        payload.status = "served";
      } else {
        return null;
      }
      if (config.isFirstStage && effectiveUserId && !getAssigneeId(order)) {
        payload.assignee = effectiveUserId;
        payload.assigned_at = new Date().toISOString();
      }
      return payload;
    },
    [effectiveUserId, getStatusConfig],
  );

  const startUndoWindow = useCallback(
    (orders, rowId) => {
      if (!setUndoToast || orders.length === 0) return;
      const snapshots = orders.map((order) => ({
        orderId: order.id,
        prevStatus: order.status,
        prevStageId: getLinkId(order.stage_id),
      }));
      setUndoToast((prev) => {
        if (prev?.timerId) clearTimeout(prev.timerId);
        const timerId = setTimeout(() => setUndoToast(null), 3000);
        return {
          snapshots,
          timerId,
          orderId: orders[orders.length - 1].id,
          rowId,
          label: HALL_UI_TEXT.undoLabel,
          onUndo: async () => {
            await runBatchSequential(
              snapshots,
              async ({ orderId, prevStatus, prevStageId }) => {
                const payload = { status: prevStatus };
                if (prevStageId) payload.stage_id = prevStageId;
                return advanceMutation.mutateAsync({
                  id: orderId,
                  payload,
                  __batch: true,
                });
              },
            );
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({
              queryKey: ["servedOrders", group.id],
            });
          },
        };
      });
    },
    [advanceMutation, setUndoToast],
  );

  const getOrderActionMeta = useCallback(
    (order) => {
      const config = getStatusConfig(order);
      const nextLabel = (config.actionLabel || "").replace(/^\u2192\s*/, "");
      const willServe =
        config.isFinishStage ||
        config.derivedNextStatus === "served" ||
        config.nextStatus === "served";
      return {
        config,
        nextLabel,
        willServe,
        rowLabel: willServe
          ? HALL_UI_TEXT.serve
          : config.isFirstStage
            ? HALL_UI_TEXT.accept
            : `\u2192 ${nextLabel}`,
        bulkLabel: willServe
          ? HALL_UI_TEXT.serveAll
          : config.isFirstStage
            ? HALL_UI_TEXT.acceptAll
            : `\u0412\u0441\u0435 \u2192 ${nextLabel}`,
      };
    },
    [getStatusConfig],
  );

  const handleOrdersAction = useCallback(
    async (orders, rowId) => {
      if (advanceMutation.isPending || batchInFlightRef.current) return;
      const actionable = orders
        .map((order) => ({
          order,
          payload: buildAdvancePayload(order),
          meta: getOrderActionMeta(order),
        }))
        .filter((entry) => entry.payload);
      if (actionable.length === 0) return;
      batchInFlightRef.current = true;
      setBatchInFlight(true);
      try {
        await runBatchSequential(actionable, async ({ order, payload }) => {
          if (onClearNotified) onClearNotified(order.id);
          return advanceMutation.mutateAsync({
            id: order.id,
            payload,
            __batch: true,
          });
        });
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["servedOrders", group.id] });
        if (actionable.every(({ meta }) => meta.willServe)) {
          startUndoWindow(
            actionable.map(({ order }) => order),
            rowId,
          );
        }
      } finally {
        batchInFlightRef.current = false;
        setBatchInFlight(false);
      }
    },
    [
      advanceMutation,
      buildAdvancePayload,
      getOrderActionMeta,
      onClearNotified,
      startUndoWindow,
      queryClient,
      group.id,
    ],
  );
  const handleSingleAction = useCallback(
    (order, rowId) => handleOrdersAction([order], rowId),
    [handleOrdersAction],
  );

  const guestName = useCallback(
    (order) => {
      const guestId = getLinkId(order.guest);
      const guest = guestId && guestsMap ? guestsMap[guestId] : null;
      if (guest) return getGuestDisplayName(guest);
      if (order.client_name) return order.client_name;
      return "\u0413\u043E\u0441\u0442\u044C";
    },
    [guestsMap],
  );
  const guestMarker = useCallback(
    (order) => {
      const label = guestName(order);
      const marker = extractGuestMarker(label);
      return marker ? `\uD83D\uDC64${marker}` : label;
    },
    [guestName],
  );

  const billData = useMemo(() => {
    if (group.type !== "table") return null;
    const guests = {};
    let total = 0;
    let paid = 0;
    const unpaidOrderIds = [];
    group.orders
      .filter((order) => order.status !== "cancelled")
      .forEach((order) => {
        const gid = getLinkId(order.guest) || "__default";
        const amount = Number(order.total_amount || 0) || 0;
        if (!guests[gid]) {
          const guest =
            gid !== "__default" && guestsMap ? guestsMap[gid] : null;
          const label = guest
            ? getGuestDisplayName(guest)
            : "\u0413\u043E\u0441\u0442\u044C";
          guests[gid] = {
            id: gid,
            name: label,
            marker: extractGuestMarker(label),
            total: 0,
          };
        }
        guests[gid].total += amount;
        total += amount;
        if (order.payment_status === "paid") {
          paid += amount;
        } else {
          const orderId = getOrderRecordId(order);
          if (orderId) unpaidOrderIds.push(orderId);
        }
      });
    const remaining = Math.max(0, total - paid);
    return {
      guests: Object.values(guests).sort((a, b) => {
        const aMarker = Number(a.marker || Number.MAX_SAFE_INTEGER);
        const bMarker = Number(b.marker || Number.MAX_SAFE_INTEGER);
        if (aMarker !== bMarker) return aMarker - bMarker;
        return String(a.name || "").localeCompare(String(b.name || ""));
      }),
      total,
      paid,
      remaining,
      unpaidOrderIds,
    };
  }, [group.orders, group.type, guestsMap]);
  const hasUnpaidBillOrders = (billData?.unpaidOrderIds || []).length > 0;
  const isBillFullyPaid = !!billData && billData.total > 0 && !hasUnpaidBillOrders;
  const canMarkTablePaid =
    !!onMarkTablePaid && isCurrentOpenSession && hasUnpaidBillOrders;

  const countRows = useCallback((rows, fallback) => {
    const count = rows.filter((row) => !row.loading).length;
    return count > 0 ? count : fallback;
  }, []);
  const getOldestAgeMinutes = useCallback((entries, getDate) => {
    if (!entries.length) return null;
    const oldest = Math.min(
      ...entries.map((entry) => safeParseDate(getDate(entry)).getTime()),
    );
    return Math.max(0, Math.floor((Date.now() - oldest) / 60000));
  }, []);

  const buildHallRows = useCallback(
    (orders, { served = false } = {}) => {
      return orders.flatMap((order) => {
        const orderId = getOrderRecordId(order);
        const itemState = served
          ? servedItemsByOrder[orderId]
          : itemsByOrder[orderId];
        const orderItems = itemState?.items || [];
        const meta = getOrderActionMeta(order);
        const secondary = guestMarker(order);
        const timeLabel = served
          ? formatClockTime(order.updated_date || order.created_date)
          : null;
        if (
          !itemState ||
          itemState.status === "idle" ||
          itemState.status === "loading"
        ) {
          return [
            {
              id: `${orderId || "order"}:${served ? "served" : "active"}:loading`,
              order,
              primary: HALL_UI_TEXT.loading,
              secondary,
              actionLabel: served ? null : meta.rowLabel,
              willServe: meta.willServe,
              loading: true,
              timeLabel,
            },
          ];
        }
        if (itemState.status === "error") {
          return [
            {
              id: `${orderId || "order"}:${served ? "served" : "active"}:error`,
              order,
              primary: HALL_UI_TEXT.itemLoadError,
              secondary,
              actionLabel: served ? null : meta.rowLabel,
              willServe: meta.willServe,
              loading: false,
              actionDisabled: true,
              timeLabel,
            },
          ];
        }
        if (orderItems.length === 0) {
          return [
            {
              id: `${orderId || "order"}:${served ? "served" : "active"}:empty`,
              order,
              primary: HALL_UI_TEXT.emptyItems,
              secondary,
              actionLabel: served ? null : meta.rowLabel,
              willServe: meta.willServe,
              loading: false,
              actionDisabled: true,
              timeLabel,
            },
          ];
        }
        return orderItems.map((item, index) => ({
          id: `${orderId || "order"}:${item.id || index}`,
          order,
          primary: `${item.dish_name || item.name || item.title || HALL_UI_TEXT.unnamedItem} \u00D7${item.quantity || 1}`,
          secondary,
          actionLabel: served ? null : meta.rowLabel,
          willServe: meta.willServe,
          loading: false,
          timeLabel,
        }));
      });
    },
    [getOrderActionMeta, guestMarker, itemsByOrder, servedItemsByOrder],
  );

  const newRows = useMemo(
    () => buildHallRows(newOrders),
    [buildHallRows, newOrders],
  );
  const readyRows = useMemo(
    () => buildHallRows(readyOrders),
    [buildHallRows, readyOrders],
  );
  const servedRows = useMemo(
    () => buildHallRows(servedOrders, { served: true }),
    [buildHallRows, servedOrders],
  );
  const requestSummary =
    tableRequests.length > 0
      ? {
          key: "requests",
          kind: "requests",
          icon: Bell,
          label: null,
          count: tableRequests.length,
          ageMin:
            getOldestAgeMinutes(
              tableRequests,
              (request) => request.created_date,
            ) || 0,
        }
      : null;
  const newSummary =
    newOrders.length > 0
      ? {
          key: "new",
          kind: "new",
          icon: null,
          label: HALL_UI_TEXT.newShort,
          count: countRows(newRows, newOrders.length),
          ageMin:
            getOldestAgeMinutes(newOrders, (order) => order.created_date) || 0,
        }
      : null;
  const readySummary =
    readyOrders.length > 0
      ? {
          key: "ready",
          kind: "ready",
          icon: null,
          label: HALL_UI_TEXT.readyShort,
          count: countRows(readyRows, readyOrders.length),
          ageMin:
            getOldestAgeMinutes(
              readyOrders,
              (order) => order.stage_entered_at || order.created_date,
            ) || 0,
        }
      : null;
  const hallSummaryItems = [requestSummary, newSummary, readySummary].filter(
    Boolean,
  );

  const inProgressSections = useMemo(
    () =>
      subGroups
        .map(({ sid, orders, cfg }) => {
          const rows = buildHallRows(orders);
          const actionMeta = getOrderActionMeta(orders[0]);
          const ageMin =
            getOldestAgeMinutes(
              orders,
              (order) => order.assigned_at || order.created_date,
            ) || 0;
          return {
            sid,
            orders,
            rows,
            rowCount: countRows(rows, orders.length),
            label: sid === "__null__" ? HALL_UI_TEXT.inProgress : cfg.label,
            bulkLabel: actionMeta.bulkLabel,
            ageMin,
            hasStuck: ageMin >= STUCK_ORDER_THRESHOLD_MIN,
          };
        })
        .filter((section) => section.orders.length > 0),
    [buildHallRows, countRows, getOldestAgeMinutes, getOrderActionMeta, subGroups],
  );

  const jumpChips = [
    tableRequests.length > 0 && {
      label: HALL_UI_TEXT.requestsShort,
      count: tableRequests.length,
      kind: "requests",
      tone: "red",
    },
    newOrders.length > 0 && {
      label: HALL_UI_TEXT.newShort,
      count: countRows(newRows, newOrders.length),
      kind: "new",
      tone: "blue",
    },
    ...inProgressSections.map((section) => ({
      label: section.label,
      count: section.rowCount,
      kind: "inProgress",
      sid: section.sid,
      tone: "amber",
    })),
    readyOrders.length > 0 && {
      label: HALL_UI_TEXT.readyShort,
      count: countRows(readyRows, readyOrders.length),
      kind: "ready",
      tone: "green",
    },
    billData &&
      billData.total > 0 && {
        label: HALL_UI_TEXT.bill,
        count: formatHallMoney(billData.total),
        kind: "bill",
        tone: "gray",
      },
  ].filter(Boolean);

  const scsChips = useMemo(() => {
    const chips = [];
    if (readyOrders.length > 0) {
      const ageMin =
        getOldestAgeMinutes(
          readyOrders,
          (o) => o.stage_entered_at || o.created_date,
        ) || 0;
      chips.push({
        key: "ready",
        label: "\u0413\u043E\u0442\u043E\u0432\u043E",
        count: readyOrders.length,
        ageMin,
        isActionable: true,
        tone: "green",
      });
    }
    if (tableRequests.length > 0) {
      const ageMin =
        getOldestAgeMinutes(tableRequests, (r) => r.created_date) || 0;
      chips.push({
        key: "requests",
        label: "\u0417\u0430\u043F\u0440\u043E\u0441\u044B",
        count: tableRequests.length,
        ageMin,
        isActionable: true,
        tone: "red",
      });
    }
    if (newOrders.length > 0) {
      const ageMin = getOldestAgeMinutes(newOrders, (o) => o.created_date) || 0;
      chips.push({
        key: "new",
        label: "\u041D\u043E\u0432\u044B\u0435",
        count: newOrders.length,
        ageMin,
        isActionable: true,
        tone: "blue",
      });
    }
    inProgressSections.forEach((section) => {
      if (section.rowCount > 0) {
        const label =
          section.sid === "__null__"
            ? HALL_UI_TEXT.inProgressShort
            : section.label;
        chips.push({
          key: section.sid,
          label,
          count: section.rowCount,
          ageMin: 0,
          isActionable: false,
          tone: "gray",
        });
      }
    });
    return chips;
  }, [
    readyOrders,
    tableRequests,
    newOrders,
    inProgressSections,
    getOldestAgeMinutes,
  ]);

  const scsOldestActionable = useMemo(() => {
    const ages = scsChips
      .filter((c) => c.isActionable && c.ageMin > 0)
      .map((c) => c.ageMin);
    return ages.length > 0 ? Math.max(...ages) : 0;
  }, [scsChips]);

  const scsUrgency = getUrgencyLevel(scsOldestActionable);

  // #821c: anchor = assigned_at || created_date because stage_entered_at
  // is not in the B6.1 Order schema. This is an order/assignment-age cue,
  // not a true per-stage timer; ready-stage edge cases need a schema follow-up.
  const inProgressAgeMin = useMemo(() => {
    return (
      getOldestAgeMinutes(
        inProgressOrders,
        (order) => order.assigned_at || order.created_date,
      ) || 0
    );
  }, [getOldestAgeMinutes, inProgressOrders]);
  const inProgressAgeLabel =
    inProgressOrders.length > 0 ? formatCompactMinutes(inProgressAgeMin) : null;
  const hasStuckInProgress =
    inProgressOrders.length > 0 &&
    inProgressAgeMin >= STUCK_ORDER_THRESHOLD_MIN;

  const scsHighlightKey = useMemo(() => {
    const actionable = scsChips.filter((c) => c.isActionable && c.ageMin > 0);
    if (actionable.length === 0) return null;
    const maxAge = Math.max(...actionable.map((c) => c.ageMin));
    for (const key of ["ready", "requests", "new"]) {
      const chip = actionable.find((c) => c.key === key && c.ageMin === maxAge);
      if (chip) return chip.key;
    }
    return actionable.find((c) => c.ageMin === maxAge)?.key || null;
  }, [scsChips]);

  const legacySummaryLines = useMemo(() => {
    const lines = [];
    if (newOrders.length > 0)
      lines.push({
        key: "new",
        label: "\u041D\u043E\u0432\u044B\u0435",
        count: newOrders.length,
        ageMin:
          getOldestAgeMinutes(newOrders, (order) => order.created_date) || 0,
      });
    if (readyOrders.length > 0)
      lines.push({
        key: "ready",
        label: "\u0413\u043E\u0442\u043E\u0432\u043E",
        count: readyOrders.length,
        ageMin:
          getOldestAgeMinutes(
            readyOrders,
            (order) => order.stage_entered_at || order.created_date,
          ) || 0,
      });
    if (inProgressOrders.length > 0)
      lines.push({
        key: "progress",
        label: "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435",
        count: inProgressOrders.length,
        ageMin:
          getOldestAgeMinutes(
            inProgressOrders,
            (order) => order.stage_entered_at || order.created_date,
          ) || 0,
      });
    return lines;
  }, [getOldestAgeMinutes, inProgressOrders, newOrders, readyOrders]);

  const ownershipState = useMemo(() => {
    if (group.type !== "table") return null;
    if (group.orders.some((order) => isOrderMine(order, effectiveUserId)))
      return "mine";
    if (group.orders.some((order) => !!getAssigneeId(order))) return "other";
    return "free";
  }, [effectiveUserId, group.orders, group.type]);

  const closeDisabledReasons = useMemo(() => {
    if (group.type !== "table") return [];
    const reasons = [];
    if (tableRequests.length > 0) reasons.push(HALL_UI_TEXT.requestsBlocker);
    if (newOrders.length > 0) reasons.push(HALL_UI_TEXT.newBlocker);
    if (inProgressOrders.length > 0)
      reasons.push(HALL_UI_TEXT.inProgressBlocker);
    if (readyOrders.length > 0) reasons.push(HALL_UI_TEXT.readyBlocker);
    return reasons;
  }, [
    group.type,
    tableRequests.length,
    newOrders.length,
    inProgressOrders.length,
    readyOrders.length,
  ]);
  const closeDisabledReason = closeDisabledReasons[0] || null;
  const reasonToKind = useMemo(
    () => ({
      [HALL_UI_TEXT.requestsBlocker]: "requests",
      [HALL_UI_TEXT.newBlocker]: "new",
      [HALL_UI_TEXT.inProgressBlocker]: "inProgress",
      [HALL_UI_TEXT.readyBlocker]: "ready",
    }),
    [],
  );
  const handleCloseTableClick = useCallback(() => {
    let sessionId = group.openSessionId || null;
    if (!sessionId) {
      const openOrder = group.orders.find(
        (o) =>
          o.status !== "closed" &&
          o.status !== "cancelled" &&
          getLinkId(o.table_session),
      );
      sessionId = openOrder ? getLinkId(openOrder.table_session) : null;
    }
    if (onCloseTable && sessionId) {
      onCloseTable(sessionId, identifier, group.id);
      return;
    }
    if (onCloseAllOrders) onCloseAllOrders(group.orders);
  }, [
    group.openSessionId,
    group.orders,
    identifier,
    onCloseAllOrders,
    onCloseTable,
  ]);
  const showOtherTableHint = useCallback(
    (event) => {
      event?.stopPropagation();
      if (ownershipState !== "other") return;
      setOwnerHintVisible(true);
      if (ownerHintTimerRef.current) clearTimeout(ownerHintTimerRef.current);
      ownerHintTimerRef.current = setTimeout(
        () => setOwnerHintVisible(false),
        1600,
      );
    },
    [ownershipState],
  );

  const getSummaryTone = useCallback(
    (kind, ageMin) => {
      if (kind === "requests")
        return ageMin >= 3 ? "text-red-600" : "text-violet-600";
      if (kind === "ready")
        return ageMin >= 5 ? "text-red-600" : "text-green-600";
      return ageMin >= (overdueMinutes || 10)
        ? "text-red-600"
        : "text-blue-600";
    },
    [overdueMinutes],
  );

  const renderHallSummaryItem = useCallback(
    (item) => {
      const Icon = item.icon;
      return (
        <button
          type="button"
          key={item.key}
          onClick={(e) => {
            e.stopPropagation();
            scrollToSection(item.kind);
          }}
          className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer active:opacity-70 ${getSummaryTone(item.kind, item.ageMin)}`}
        >
          {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
          {item.label && <span>{item.label}</span>}
          <span className="font-semibold text-slate-900">{item.count}</span>
          <span className="text-slate-300">{"\u00B7"}</span>
          <span>{formatCompactMinutes(item.ageMin)}</span>
        </button>
      );
    },
    [getSummaryTone, scrollToSection],
  );

  const renderHallRows = useCallback(
    (rows, tone = "slate", readOnly = false) => {
      const palette = {
        blue: {
          bg: "bg-blue-50/80",
          border: "border-blue-200",
          button: "border-blue-200 bg-white text-blue-700",
        },
        green: {
          bg: "bg-green-50/80",
          border: "border-green-200",
          button: "border-green-200 bg-white text-green-700",
        },
        amber: {
          bg: "bg-amber-50/80",
          border: "border-amber-200",
          button: "border-amber-200 bg-white text-amber-700",
        },
        slate: {
          bg: "bg-slate-50",
          border: "border-slate-200",
          button: "border-slate-200 bg-white text-slate-700",
        },
      }[tone] || {
        bg: "bg-slate-50",
        border: "border-slate-200",
        button: "border-slate-200 bg-white text-slate-700",
      };

      const toastOrderId = undoToast?.orderId;
      const renderedToast = new Set();

      return (
        <div className="space-y-1.5">
          {rows.map((row, idx) => {
            const isLastOfOrder =
              !rows[idx + 1] || rows[idx + 1].order?.id !== row.order?.id;
            const showToast =
              toastOrderId &&
              row.order?.id === toastOrderId &&
              (undoToast.rowId ? row.id === undoToast.rowId : isLastOfOrder) &&
              !renderedToast.has(toastOrderId);
            if (showToast) renderedToast.add(toastOrderId);
            const ageMin = getAgeMinutes(row.order?.created_date);
            const overdueThreshold = overdueMinutes || 10;
            const urgencyClass =
              ageMin >= overdueThreshold + 5
                ? "border-l-4 border-l-red-500"
                : ageMin >= overdueThreshold
                  ? "border-l-4 border-l-amber-400"
                  : "";

            return (
              <React.Fragment key={row.id}>
                <div
                  className={`rounded-lg border ${palette.border} ${palette.bg} px-3 py-2 ${urgencyClass}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`truncate text-sm ${row.loading ? "text-slate-400" : row.actionDisabled ? "font-medium text-slate-500" : "font-medium text-slate-900"}`}
                        >
                          {row.primary}
                        </span>
                        {row.secondary && (
                          <span className="shrink-0 text-xs text-slate-500">
                            {row.secondary}
                          </span>
                        )}
                      </div>
                    </div>
                    {readOnly ? (
                      <span className="shrink-0 text-xs text-slate-400">
                        {row.timeLabel}
                      </span>
                    ) : row.actionLabel ? (
                      <button
                        type="button"
                        onClick={() => handleSingleAction(row.order, row.id)}
                        disabled={
                          advanceMutation.isPending ||
                          row.loading ||
                          row.actionDisabled
                        }
                        className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold min-h-[36px] active:scale-[0.98] disabled:opacity-60 ${row.willServe ? "border-green-200 bg-white text-green-700" : row.actionLabel === HALL_UI_TEXT.accept ? "border-blue-200 bg-white text-blue-700" : palette.button}`}
                      >
                        {advanceMutation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          row.actionLabel
                        )}
                      </button>
                    ) : null}
                  </div>
                </div>
                {showToast && (
                  <div className="flex items-center justify-between bg-slate-800 text-white text-xs rounded-lg px-3 py-2">
                    <span>{undoToast.label || HALL_UI_TEXT.undoLabel}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (undoToast.timerId) clearTimeout(undoToast.timerId);
                        undoToast.onUndo();
                        setUndoToast(null);
                      }}
                      className="ml-3 font-semibold text-amber-300 underline min-h-[36px] flex items-center"
                    >
                      {HALL_UI_TEXT.undo}
                    </button>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      );
    },
    [advanceMutation.isPending, handleSingleAction, undoToast, setUndoToast],
  );

  const renderLegacyOrderCard = useCallback(
    (order) => {
      const config = getStatusConfig(order);
      const actionMeta = getOrderActionMeta(order);
      const itemState = itemsByOrder[getOrderRecordId(order)];
      const orderItems = itemState?.items || [];
      const emptyLabel =
        itemState?.status === "error"
          ? HALL_UI_TEXT.itemLoadError
          : itemState?.status === "empty"
            ? HALL_UI_TEXT.emptyItems
            : HALL_UI_TEXT.loading;
      const badgeStyle = config.color
        ? {
            backgroundColor: `${config.color}20`,
            borderColor: config.color,
            color: config.color,
          }
        : undefined;
      const actionLabel = actionMeta.willServe
        ? HALL_UI_TEXT.serve
        : config.isFirstStage
          ? HALL_UI_TEXT.accept
          : actionMeta.nextLabel ||
            config.actionLabel ||
            "\u0414\u0430\u043B\u0435\u0435";
      return (
        <div
          key={order.id}
          className="rounded-lg border border-slate-200 bg-white px-3 py-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-slate-900">
                {guestName(order)}
              </div>
              <div className="text-xs text-slate-400">
                {formatClockTime(order.created_date)}
              </div>
            </div>
            <Badge
              variant="outline"
              className={`text-[10px] ${config.badgeClass || ""}`}
              style={badgeStyle}
            >
              {config.label}
            </Badge>
          </div>
          <div className="space-y-1">
            {orderItems.length > 0 ? (
              orderItems.map((item, index) => (
                <div
                  key={item.id || index}
                  className="text-xs text-slate-600"
                >{`${item.dish_name || item.name || item.title || HALL_UI_TEXT.unnamedItem} \u00D7${item.quantity || 1}`}</div>
              ))
            ) : (
              <div className="text-xs text-slate-400">{emptyLabel}</div>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
            {order.order_number ? (
              <span className="text-[10px] text-slate-400">
                {order.order_number}
              </span>
            ) : (
              <span />
            )}
            {buildAdvancePayload(order) && (
              <button
                type="button"
                onClick={() => handleSingleAction(order)}
                disabled={advanceMutation.isPending || batchInFlight}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 min-h-[36px] active:scale-[0.98] disabled:opacity-60"
              >
                {advanceMutation.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  actionLabel
                )}
              </button>
            )}
          </div>
        </div>
      );
    },
    [
      advanceMutation.isPending,
      buildAdvancePayload,
      getOrderActionMeta,
      getStatusConfig,
      guestName,
      handleSingleAction,
      itemsByOrder,
    ],
  );

  const highlightRing = isHighlighted
    ? "ring-2 ring-indigo-400 ring-offset-1"
    : "";

  return (
    <div
      data-group-id={group.compositeKey}
      className={`mb-3 rounded-lg border border-slate-200 overflow-hidden transition-all duration-300 ${isWaiterOpened ? "bg-amber-50 border-l-[3px] border-l-amber-300" : `${style.bgClass} ${style.borderClass}`} ${highlightRing}`}
    >
      <div
        className="px-4 pt-3 pb-3 cursor-pointer active:opacity-80"
        onClick={onToggleExpand}
        role="button"
        aria-expanded={isExpanded}
        aria-label={
          group.type === "table" ? identifier : `${identifier}: ${statusLabel}`
        }
      >
        {group.type === "table" ? (
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                minHeight: "72px",
              }}
            >
              <div
                style={{
                  position: "relative",
                  flexShrink: 0,
                  width: "84px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
              >
                {ownershipState === "mine" && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-7px",
                      left: "-7px",
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      background: "#FFF8E7",
                      border: "1.5px solid #FFD60A50",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.13)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "13px",
                      zIndex: 2,
                    }}
                    aria-label={"\u041C\u043E\u0439 \u0441\u0442\u043E\u043B"}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {"\u2605"}
                  </div>
                )}
                {ownershipState === "other" && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      showOtherTableHint(e);
                    }}
                    aria-label={HALL_UI_TEXT.otherTableTitle}
                    style={{
                      position: "absolute",
                      top: "-7px",
                      left: "-7px",
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      background: "#f2f2f7",
                      border: "1.5px solid #d1d1d6",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.13)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "13px",
                      zIndex: 2,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    {"\uD83D\uDD12"}
                  </button>
                )}
                {ownershipState === "free" && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-7px",
                      left: "-7px",
                      width: "26px",
                      height: "26px",
                      borderRadius: "50%",
                      background: "#EAF7EE",
                      border: "1.5px solid #34c75940",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.13)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "13px",
                      zIndex: 2,
                    }}
                    aria-label={
                      "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u0441\u0442\u043E\u043B"
                    }
                    onClick={(e) => e.stopPropagation()}
                  >
                    {"\u2606"}
                  </div>
                )}
                <div
                  style={{
                    width: "78px",
                    height: "54px",
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ...URGENCY_IDENTITY_STYLE[scsUrgency],
                    ...(isWaiterOpened
                      ? { background: "#fef3c7", border: "1px solid #fcd34d" }
                      : {}),
                    ...(ownershipState === "free"
                      ? {
                          outline: "2.5px solid #34c75980",
                          outlineOffset: "3px",
                        }
                      : {}),
                  }}
                >
                  <span
                    style={{
                      fontSize: "26px",
                      fontWeight: 700,
                      color: isWaiterOpened ? "#92400e" : "#1c1c1e",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {compactTableLabel}
                  </span>
                </div>
              </div>
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "6px",
                  minWidth: 0,
                  alignContent: "center",
                }}
              >
                {scsChips.length > 0 ? (
                  scsChips.map((chip) => {
                    const isHighlight = chip.key === scsHighlightKey;
                    const chipStyle = isHighlight
                      ? SCS_SOLID_CHIP[chip.tone]
                      : SCS_CHIP_STYLES[chip.tone];
                    const text = chip.isActionable
                      ? `${chip.label} ${chip.count} \u00B7 ${formatCompactMinutes(chip.ageMin)}`
                      : `${chip.label} ${chip.count}`;
                    return (
                      <span
                        key={chip.key}
                        style={{
                          height: "26px",
                          padding: "0 9px",
                          borderRadius: "13px",
                          fontSize: "13px",
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          display: "inline-flex",
                          alignItems: "center",
                          ...chipStyle,
                        }}
                      >
                        {text}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-xs text-slate-400">
                    {HALL_UI_TEXT.noActions}
                  </span>
                )}
                {inProgressAgeLabel && (
                  <span className="inline-flex h-[26px] items-center gap-1 rounded-[13px] bg-slate-100 px-2 text-xs font-medium text-slate-500">
                    <Clock className="h-3 w-3" />
                    {inProgressAgeLabel}
                  </span>
                )}
                {!isExpanded && hasStuckInProgress && (
                  <Badge className="inline-flex h-[26px] items-center rounded-[13px] border border-amber-200 bg-amber-100 px-2 text-[11px] font-semibold text-amber-800 shadow-none">
                    <Clock className="mr-1 h-3 w-3" />
                    {HALL_UI_TEXT.stuck}
                  </Badge>
                )}
              </div>
              {isExpanded && (
                <span className="text-xs font-semibold text-slate-500 shrink-0 self-start">
                  {HALL_UI_TEXT.collapse}
                </span>
              )}
            </div>
            {ownerHintVisible && (
              <div className="rounded-lg bg-slate-900 px-3 py-2 text-white mt-2">
                <div className="text-xs font-semibold">
                  {HALL_UI_TEXT.otherTableTitle}
                </div>
                <div className="text-[11px] text-slate-200">
                  {HALL_UI_TEXT.otherTableHint}
                </div>
              </div>
            )}
          </div>
        ) : (
          <React.Fragment>
            <div className="flex items-start justify-between gap-2 mb-1">
              <span className="font-bold text-base leading-tight flex-1 min-w-0 text-slate-900 truncate">
                {identifier}
              </span>
              <span
                className={`text-xs font-medium shrink-0 flex items-center gap-0.5 ${isOverdue ? "text-red-600" : "text-slate-500"}`}
              >
                <Clock
                  className={`w-3 h-3 ${isOverdue ? "text-red-500" : ""}`}
                />
                {elapsedLabel}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mb-1 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <ChannelIcon className="w-3.5 h-3.5" />
                {channelConfig.label}
              </span>
              <span className="text-slate-300">{"\u00B7"}</span>
              <span
                className={`text-xs font-semibold ${style.textClass || "text-slate-700"}`}
              >
                {statusLabel}
              </span>
              {(newOrders.length > 0 || readyOrders.length > 0) && (
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              )}
              {contactInfo && (contactInfo.name || contactInfo.phone) && (
                <React.Fragment>
                  <span className="text-xs text-slate-500 ml-auto truncate max-w-[120px]">
                    {contactInfo.name || ""}
                  </span>
                  {contactInfo.phone && (
                    <a
                      href={`tel:${contactInfo.phone}`}
                      onClick={(event) => event.stopPropagation()}
                      className="text-xs text-blue-600 shrink-0"
                    >
                      +7{"\u2026"}
                      {contactInfo.phone.slice(-4)}
                    </a>
                  )}
                </React.Fragment>
              )}
            </div>
            {legacySummaryLines.length > 0 ? (
              <div className="space-y-0.5 mt-0.5">
                {legacySummaryLines.map((line) => (
                  <div
                    key={line.key}
                    className="text-xs text-slate-700 flex items-center gap-1 leading-snug"
                  >
                    <span className="font-medium">{`${line.count} ${line.label}`}</span>
                    <span className="text-slate-300">{"\u00B7"}</span>
                    <span>{`${line.ageMin} \u043C\u0438\u043D`}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-slate-400">
                {
                  "\u041D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0445 \u0437\u0430\u043A\u0430\u0437\u043E\u0432"
                }
              </div>
            )}
          </React.Fragment>
        )}
      </div>

      <div
        className={`overflow-hidden transition-all duration-200 ease-out ${isExpanded ? "max-h-[3000px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        {isExpanded && (
          <div className="border-t border-slate-200 px-4 py-3 space-y-4">
            {group.type === "table" ? (
              <React.Fragment>
                {jumpChips.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pb-3">
                    {jumpChips.map((chip) => (
                      <button
                        key={chip.sid || chip.kind}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          scrollToSection(chip.kind, chip.sid);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border min-h-[32px] ${HALL_CHIP_STYLES[chip.tone]}`}
                      >
                        {`${chip.label} ${chip.count}`}
                      </button>
                    ))}
                  </div>
                )}
                {tableRequests.length > 0 && (
                  <div ref={requestsSectionRef}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
                        <span className="bg-violet-50 rounded-md px-2 py-0.5">{`${HALL_UI_TEXT.requests} (${tableRequests.length})`}</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="space-y-1.5">
                      {tableRequests.map((request) => {
                        const ageMin = getAgeMinutes(request.created_date);
                        const label =
                          REQUEST_TYPE_LABELS[request.request_type] ||
                          request.request_type;
                        const isAccepted = request.status === "accepted";
                        const isAssignedToMe =
                          request.assignee === effectiveUserId;
                        return (
                          <div
                            key={request.id}
                            className="rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2"
                          >
                            <div className="flex items-center gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="truncate text-sm font-medium text-slate-900">
                                    {label}
                                  </span>
                                  <span className="text-xs text-violet-500 shrink-0">
                                    {formatCompactMinutes(ageMin)}
                                  </span>
                                  {isAccepted &&
                                    isAssignedToMe &&
                                    staffName && (
                                      <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                                        {staffName}
                                      </span>
                                    )}
                                </div>
                                {request.comment && (
                                  <div className="mt-0.5 text-xs text-slate-500 truncate">
                                    {request.comment}
                                  </div>
                                )}
                              </div>
                              {onCloseRequest &&
                                (isAccepted ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onCloseRequest(request.id, "done")
                                    }
                                    disabled={isRequestPending}
                                    className="shrink-0 rounded-lg border border-green-200 bg-white px-3 py-2 text-xs font-semibold text-green-700 min-h-[36px] active:scale-[0.98] disabled:opacity-60"
                                  >
                                    {HALL_UI_TEXT.serveRequest}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onCloseRequest(request.id, "accepted", {
                                        assignee: effectiveUserId,
                                        assigned_at: new Date().toISOString(),
                                      })
                                    }
                                    disabled={isRequestPending}
                                    className="shrink-0 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 min-h-[36px] active:scale-[0.98] disabled:opacity-60"
                                  >
                                    {HALL_UI_TEXT.acceptRequest}
                                  </button>
                                ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {tableRequests.length > 0 &&
                      (() => {
                        const allNew = tableRequests.every(
                          (r) =>
                            !r.status ||
                            r.status === "new" ||
                            r.status === "open",
                        );
                        const allAccepted = tableRequests.every(
                          (r) => r.status === "accepted",
                        );
                        if (!allNew && !allAccepted) return null;
                        return (
                          <div className="border-t border-red-100 pt-2 mt-2">
                            <button
                              type="button"
                              onClick={async () => {
                                if (allNew) {
                                  await runBatchSequential(tableRequests, (r) =>
                                    onBatchCloseRequestAsync(r.id, "accepted", {
                                      assignee: effectiveUserId,
                                      assigned_at: new Date().toISOString(),
                                    }),
                                  );
                                } else {
                                  await runBatchSequential(tableRequests, (r) =>
                                    onBatchCloseRequestAsync(r.id, "done"),
                                  );
                                }
                                queryClient.invalidateQueries({
                                  queryKey: ["serviceRequests"],
                                });
                              }}
                              disabled={isRequestPending}
                              className="w-full rounded-lg bg-red-500 text-white px-4 py-2.5 text-sm font-semibold min-h-[44px] active:scale-[0.99] disabled:opacity-60"
                            >
                              {allNew
                                ? `${HALL_UI_TEXT.acceptAllRequests} (${tableRequests.length})`
                                : `${HALL_UI_TEXT.serveAllRequests} (${tableRequests.length})`}
                            </button>
                          </div>
                        );
                      })()}
                  </div>
                )}

                {newOrders.length > 0 && (
                  <div ref={newSectionRef}>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                        <span className="bg-blue-50 rounded-md px-2 py-0.5">{`${HALL_UI_TEXT.new} ${HALL_UI_TEXT.sessionScope} (${uniqueGuests(newOrders)} ${pluralRu(uniqueGuests(newOrders), "\u0433\u043E\u0441\u0442\u044C", "\u0433\u043E\u0441\u0442\u044F", "\u0433\u043E\u0441\u0442\u0435\u0439")} \u00B7 ${countRows(newRows, newOrders.length)} ${pluralRu(countRows(newRows, newOrders.length), "\u0431\u043B\u044E\u0434\u043E", "\u0431\u043B\u044E\u0434\u0430", "\u0431\u043B\u044E\u0434")})`}</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </div>
                    {renderHallRows(newRows, "blue")}
                    <div className="border-t border-blue-100 pt-2 mt-2">
                      <button
                        type="button"
                        onClick={() => handleOrdersAction(newOrders)}
                        disabled={advanceMutation.isPending || batchInFlight}
                        className="w-full rounded-lg bg-blue-600 text-white px-4 py-2.5 text-sm font-semibold min-h-[44px] active:scale-[0.99] disabled:opacity-60"
                      >
                        {getOrderActionMeta(newOrders[0]).willServe
                          ? `${HALL_UI_TEXT.serveAll} (${countRows(newRows, newOrders.length)})`
                          : `${HALL_UI_TEXT.acceptAll} (${countRows(newRows, newOrders.length)})`}
                      </button>
                    </div>
                  </div>
                )}

                {inProgressSections.map((section, idx) => {
                  const isSubExpanded = !!expandedSubGroups[section.sid];
                  return (
                    <div
                      key={section.sid}
                      ref={(el) => {
                        inProgressSectionRefs.current[section.sid] = el;
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSubGroups((prev) => ({
                            ...prev,
                            [section.sid]: !prev[section.sid],
                          }))
                        }
                        className="mb-2 flex w-full items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2 opacity-60">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                            {section.label}
                          </span>
                          <span className="text-[11px] text-slate-400">{`\u00B7 ${HALL_UI_TEXT.sessionScopeInline} \u00B7 ${uniqueGuests(section.orders)} ${pluralRu(uniqueGuests(section.orders), "\u0433\u043E\u0441\u0442\u044C", "\u0433\u043E\u0441\u0442\u044F", "\u0433\u043E\u0441\u0442\u0435\u0439")} \u00B7 ${section.rowCount} ${pluralRu(section.rowCount, "\u0431\u043B\u044E\u0434\u043E", "\u0431\u043B\u044E\u0434\u0430", "\u0431\u043B\u044E\u0434")}`}</span>
                          {section.ageMin > 0 && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${section.hasStuck ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-500"}`}
                            >
                              <Clock className="h-3 w-3" />
                              {formatCompactMinutes(section.ageMin)}
                              {section.hasStuck && (
                                <span>{HALL_UI_TEXT.stuck}</span>
                              )}
                            </span>
                          )}
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 opacity-60 transition-transform ${isSubExpanded ? "rotate-180" : ""}`}
                        />
                      </button>
                      {isSubExpanded && (
                        <div className="opacity-60">
                          {renderHallRows(section.rows, "amber")}
                          <div className="border-t border-amber-100 pt-2 mt-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOrdersAction(section.orders);
                              }}
                              disabled={
                                advanceMutation.isPending || batchInFlight
                              }
                              className="w-full rounded-lg bg-amber-500 text-white px-4 py-2.5 text-sm font-semibold min-h-[44px] active:scale-[0.99] disabled:opacity-60"
                            >{`${section.bulkLabel} (${section.rowCount})`}</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {readyOrders.length > 0 && (
                  <div ref={readySectionRef}>
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-green-600">
                        <span className="bg-green-50 rounded-md px-2 py-0.5">{`${HALL_UI_TEXT.ready} ${HALL_UI_TEXT.sessionScope} (${uniqueGuests(readyOrders)} ${pluralRu(uniqueGuests(readyOrders), "\u0433\u043E\u0441\u0442\u044C", "\u0433\u043E\u0441\u0442\u044F", "\u0433\u043E\u0441\u0442\u0435\u0439")} \u00B7 ${countRows(readyRows, readyOrders.length)} ${pluralRu(countRows(readyRows, readyOrders.length), "\u0431\u043B\u044E\u0434\u043E", "\u0431\u043B\u044E\u0434\u0430", "\u0431\u043B\u044E\u0434")})`}</span>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    </div>
                    {renderHallRows(readyRows, "green")}
                    <div className="border-t border-green-100 pt-2 mt-2">
                      <button
                        type="button"
                        onClick={() => handleOrdersAction(readyOrders)}
                        disabled={advanceMutation.isPending || batchInFlight}
                        className="w-full rounded-lg bg-green-600 text-white px-4 py-2.5 text-sm font-semibold min-h-[44px] active:scale-[0.99] disabled:opacity-60"
                      >{`${HALL_UI_TEXT.serveAll} (${countRows(readyRows, readyOrders.length)})`}</button>
                    </div>
                  </div>
                )}

                {servedOrders.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setServedExpanded((prev) => !prev)}
                      className="mb-2 flex w-full items-center justify-between text-left"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 opacity-60">{`${HALL_UI_TEXT.served} ${HALL_UI_TEXT.sessionScope} (${uniqueGuests(servedOrders)} ${pluralRu(uniqueGuests(servedOrders), "\u0433\u043E\u0441\u0442\u044C", "\u0433\u043E\u0441\u0442\u044F", "\u0433\u043E\u0441\u0442\u0435\u0439")} \u00B7 ${countRows(servedRows, servedOrders.length)} ${pluralRu(countRows(servedRows, servedOrders.length), "\u0431\u043B\u044E\u0434\u043E", "\u0431\u043B\u044E\u0434\u0430", "\u0431\u043B\u044E\u0434")})`}</span>
                      <span className="text-xs font-medium text-slate-400">
                        {servedExpanded ? HALL_UI_TEXT.hide : HALL_UI_TEXT.show}
                      </span>
                    </button>
                    {servedExpanded && (
                      <div className="opacity-60">
                        {renderHallRows(servedRows, "slate", true)}
                      </div>
                    )}
                  </div>
                )}

                {onAddDishToTable && isCurrentOpenSession && (
                  <div className="pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddDishToTable(group.id);
                      }}
                      className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 shadow-sm active:scale-[0.99]"
                      aria-label={HALL_UI_TEXT.addDishToTable}
                      title={HALL_UI_TEXT.addDishToTable}
                    >
                      <Plus className="h-4 w-4" />
                      <span>{HALL_UI_TEXT.addDishToTable}</span>
                    </button>
                  </div>
                )}

                {billData && billData.total > 0 && (
                  <div
                    className={`rounded-xl border p-3 ${hasBillRequest ? "border-violet-300 bg-violet-50/80" : "border-slate-200 bg-slate-50"}`}
                  >
                    <button
                      type="button"
                      onClick={() => setBillExpanded((prev) => !prev)}
                      className="flex w-full items-start justify-between gap-3 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          {HALL_UI_TEXT.bill}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">{`${HALL_UI_TEXT.total} ${formatHallMoney(billData.total)}`}</div>
                        {!billExpanded &&
                          billData.remaining < billData.total && (
                            <div className="mt-1 text-xs text-slate-500">{`${HALL_UI_TEXT.remaining} ${formatHallMoney(billData.remaining)}`}</div>
                          )}
                      </div>
                      {billExpanded ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 mt-1" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 mt-1" />
                      )}
                    </button>
                    {billExpanded && (
                      <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                        {billData.guests.map((guest, index) => (
                          <div
                            key={`${guest.id}:${index}`}
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="text-slate-600">{guest.name}</span>
                            <span className="font-medium text-slate-900">
                              {formatHallMoney(guest.total)}
                            </span>
                          </div>
                        ))}
                        <div className="border-t border-slate-200 pt-2 space-y-1 text-sm">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-slate-500">
                              {HALL_UI_TEXT.paid}
                            </span>
                            <span className="font-medium text-slate-700">
                              {formatHallMoney(billData.paid)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-3 font-semibold text-slate-900">
                            <span>{HALL_UI_TEXT.remaining}</span>
                            <span>{formatHallMoney(billData.remaining)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    {isCurrentOpenSession && isBillFullyPaid && (
                      <div className="mt-3 flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{HALL_UI_TEXT.paid}</span>
                      </div>
                    )}
                    {canMarkTablePaid && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMarkTablePaid({
                            groupKey: group.compositeKey,
                            orderIds: billData.unpaidOrderIds,
                          });
                        }}
                        disabled={isMarkingPaid}
                        className={`mt-3 flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold shadow-sm active:scale-[0.99] ${isMarkingPaid ? "border-slate-200 bg-slate-100 text-slate-400 cursor-wait" : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                      >
                        {isMarkingPaid ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        <span>
                          {isMarkingPaid
                            ? HALL_UI_TEXT.markingPaid
                            : HALL_UI_TEXT.markPaid}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                {onCloseTable && group.orders.length > 0 && group.openSessionId && group.sessionId === group.openSessionId && (
                  <div className="pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={handleCloseTableClick}
                      disabled={!!closeDisabledReason}
                      className={`w-full min-h-[44px] flex items-center justify-center gap-2 font-medium text-sm rounded-lg border transition-all active:scale-[0.99] ${closeDisabledReason ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed" : "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"}`}
                    >
                      <X className="w-4 h-4" />
                      {HALL_UI_TEXT.closeTable}
                    </button>
                    {closeDisabledReasons.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-slate-400 text-center leading-relaxed">
                        {`${HALL_UI_TEXT.closeHint} `}
                        {closeDisabledReasons.map((reason, i) => {
                          const kind = reasonToKind[reason];
                          const countMap = {
                            requests: `${tableRequests.length} \u0437\u0430\u043F\u0440.`,
                            new: `${newOrders.length} \u043D\u043E\u0432.`,
                            inProgress: `${inProgressOrders.length} \u0432 \u0440\u0430\u0431\u043E\u0442\u0435`,
                            ready: `${readyOrders.length} \u0433\u043E\u0442.`,
                          };
                          const actionMap = {
                            requests: HALL_UI_TEXT.closeActionRequests,
                            new: HALL_UI_TEXT.closeActionNew,
                            inProgress: HALL_UI_TEXT.closeActionInProgress,
                            ready: HALL_UI_TEXT.closeActionReady,
                          };
                          const actionText = actionMap[kind]
                            ? `${actionMap[kind]} ${countMap[kind] || ""}`
                            : reason;
                          return (
                            <React.Fragment key={kind || i}>
                              {i > 0 && <span> · </span>}
                              <button
                                type="button"
                                onClick={() => scrollToSection(kind)}
                                className="text-red-500 font-medium active:text-red-700"
                              >{`\u2192 ${actionText}`}</button>
                            </React.Fragment>
                          );
                        })}
                      </p>
                    )}
                  </div>
                )}
              </React.Fragment>
            ) : (
              <React.Fragment>
                {newOrders.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                        <span className="bg-blue-50 rounded-md px-2 py-0.5">{`\u041D\u043E\u0432\u044B\u0435 (${newOrders.length})`}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOrdersAction(newOrders)}
                        disabled={advanceMutation.isPending || batchInFlight}
                        className="text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1 rounded min-h-[44px] active:scale-95 disabled:opacity-60"
                      >
                        {
                          "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0432\u0441\u0435"
                        }
                      </button>
                    </div>
                    <div className="space-y-2">
                      {newOrders.map(renderLegacyOrderCard)}
                    </div>
                  </div>
                )}
                {inProgressOrders.length > 0 && (
                  <div>
                    <div
                      className="flex items-center justify-between mb-2 cursor-pointer min-h-[44px]"
                      onClick={() => setInProgressExpanded((prev) => !prev)}
                    >
                      <p className="text-[11px] font-bold text-amber-400 uppercase tracking-wider opacity-60">{`\u0412 \u0440\u0430\u0431\u043E\u0442\u0435 (${inProgressOrders.length})`}</p>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${inProgressExpanded ? "rotate-180" : ""}`}
                      />
                    </div>
                    {inProgressExpanded && (
                      <div className="space-y-3">
                        {subGroups.map(({ sid, orders, cfg }) => {
                          const isSubExpanded = !!expandedSubGroups[sid];
                          const actionMeta = getOrderActionMeta(orders[0]);
                          const subGroupLabel =
                            sid === "__null__"
                              ? "\u0412 \u0420\u0410\u0411\u041E\u0422\u0415"
                              : cfg.label;
                          if (subGroups.length === 1)
                            return (
                              <div key={sid} className="space-y-2">
                                {orders.map(renderLegacyOrderCard)}
                              </div>
                            );
                          return (
                            <div key={sid}>
                              <div
                                className="flex items-center justify-between mb-1.5 cursor-pointer min-h-[44px]"
                                onClick={() =>
                                  setExpandedSubGroups((prev) => ({
                                    ...prev,
                                    [sid]: !prev[sid],
                                  }))
                                }
                              >
                                <div className="flex items-center gap-2">
                                  <ChevronDown
                                    className={`w-3 h-3 text-slate-400 transition-transform ${isSubExpanded ? "rotate-180" : ""}`}
                                  />
                                  <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">{`${subGroupLabel} (${orders.length})`}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleOrdersAction(orders);
                                  }}
                                  disabled={
                                    advanceMutation.isPending || batchInFlight
                                  }
                                  className="text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded min-h-[36px] active:scale-95 disabled:opacity-60"
                                >
                                  {actionMeta.bulkLabel}
                                </button>
                              </div>
                              {isSubExpanded && (
                                <div className="space-y-2">
                                  {orders.map(renderLegacyOrderCard)}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
                {readyOrders.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[11px] font-bold text-green-600 uppercase tracking-wider">
                        <span className="bg-green-50 rounded-md px-2 py-0.5">{`\u0413\u043E\u0442\u043E\u0432\u043E \u043A \u0432\u044B\u0434\u0430\u0447\u0435 (${readyOrders.length})`}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOrdersAction(readyOrders)}
                        disabled={advanceMutation.isPending || batchInFlight}
                        className="text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded min-h-[44px] active:scale-95 disabled:opacity-60"
                      >
                        {
                          "\u0412\u044B\u0434\u0430\u0442\u044C \u0432\u0441\u0435"
                        }
                      </button>
                    </div>
                    <div className="space-y-2">
                      {readyOrders.map(renderLegacyOrderCard)}
                    </div>
                  </div>
                )}
                {contactInfo && (
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    {contactInfo.name && (
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-700">
                          {contactInfo.name}
                        </span>
                      </div>
                    )}
                    {contactInfo.phone && (
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <a
                          href={`tel:${contactInfo.phone}`}
                          className="text-blue-600 underline"
                        >
                          {contactInfo.phone}
                        </a>
                      </div>
                    )}
                    {contactInfo.address && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="text-slate-600">
                          {contactInfo.address}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
