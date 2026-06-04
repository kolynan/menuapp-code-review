/* ═══════════════════════════════════════════════════════════════════════════
   STAFFORDERSMOBILE — v4.0.0 (2026-03-05) UX Redesign — Expand/Collapse Cards

   CHANGES in v4.0.0 (UX Redesign — Expand/Collapse Cards — S77):
   - Replaced detail view navigation with inline expand/collapse cards
   - Collapsed card: identifier + elapsed time + channel + status + items preview + request badges
   - Expanded card (Hall): Block A (active orders) + Block B (action) + Block C (requests)
     + Block E (bill summary) + Block F (completed orders) + Block D (close table)
   - Expanded card (Pickup/Delivery): Block A (full items) + Block B (action) + contacts
   - Max 1 expanded card at a time; tap to toggle
   - Animation: height 200ms ease-out, content opacity transition
   - Items loaded through bounded grouped OrderItem query, cached 60s
   - Human-readable status labels, no system IDs or raw i18n keys
   - Order number displayed as secondary gray text
   - Request badges (bill/waiter) on collapsed hall cards
   - Bill summary with per-guest breakdown
   - Close table with disable reasons

   CHANGES in v3.7.0 (Bug Fixes — S76):
   - BUG-S76-01: Fixed i18n — status badge now translates OrderStage names via t()
   - BUG-S76-02: Fixed i18n — action button text now translates OrderStage names via t()
   - BUG-S76-03: Fixed client_name display in detail view for Pickup/Delivery orders

   CHANGES in v3.6.0 (P0 Stale Data + Close Table Confirm — S74):
   - P0: Detail view forces refetch on open (prevents stale order list)
   - P0: Notification effect invalidates orders query when new orders detected
   - P0: computeTableStatus reordered — NEW before STALE (new orders clear ПРОСРОЧЕН)
   - P0: "Закрыть стол" replaced browser confirm() with React confirmation dialog
   - Dialog: table name in title, destructive red button, 44px touch targets, mobile 320px safe

   CHANGES in v3.5.0 (SESS-016 — Session Cleanup Integration):
   - Added runSessionCleanup() import from @/components/sessionCleanupJob
   - Added useEffect + setInterval(5min) to auto-expire stale sessions
   - Silent background job: logs only when actions taken or errors occur
   - Idempotent: safe to run on each mount + every 5 minutes

   CHANGES in v3.4.0 (UI Bug Fixes — 4 bugs from Deep Test S66):
   - BUG-S66-01: Detail view now opens reliably (removed translate-x animation, z-40)
   - BUG-S66-02: PREPARING cards show CTA for advanceable orders (was hidden)
   - BUG-S65-04: First-stage CTA opens detail view (prevents blind accept)
   - BUG-S65-05: Fixed double "Стол" prefix (displayName + banner)

   CHANGES in v3.2.0 (Sprint D — Waiter Screen V2):
   - V2-09: BannerNotification — in-app banner overlay for new order events
   - Fixed position at top of viewport, z-60 (above everything)
   - Content: "Стол N: Новый заказ" with table name + event type
   - Auto-hide after 5 seconds, swipe-up to dismiss early
   - Tap banner → scroll to relevant table card with brief highlight
   - De-duplication: multiple events in same cycle → "3 новых заказа"
   - Works on all screens (Mine, Free, Others, Detail view)
   - Non-blocking: content below remains interactive

   CHANGES in v3.1.0 (Sprint B — Waiter Screen V2):
   - V2-02: TableDetailScreen — full-screen detail view, slide-in from right
   - V2-03: Split-tap — CTA button executes action, card body opens detail view
   - Scroll position preserved when returning from detail view
   - DetailOrderRow — auto-fetches items in detail view (no lazy loading needed)
   - GuestOrderSection — per-guest action buttons (48px min, full-width)
   - Swipe-right back navigation on TableDetailScreen
   - liveDetailGroup: detail view auto-updates via polling

   CHANGES in v3.0.0 (Sprint A — Waiter Screen V2):
   - V2-01: Compact card layout (table name + zone, status badge, guest/order count, elapsed time, 1 CTA)
   - V2-05: Color-coded left borders (purple/blue/amber/green/gray/red per status)
   - V2-06: Muted Preparing cards (gray bg, 2px border, no CTA)
   - V2-08: Guest-labeled CTA ("Accept (Guest #N)" format)
   - V2-10: 52px min-height full-width primary CTA button
   - Sort: Mine tab sorted BILL_REQUESTED > NEW > READY > ALL_SERVED > PREPARING (oldest first within group)
   - Added computeTableStatus() and computeGroupCTA() helpers
   - Added TABLE_STATUS_STYLES and TABLE_STATUS_SORT_PRIORITY mappings

   STAFFORDERSMOBILE — v2.7.3 (2026-02-02)
   
   CHANGES in v2.7.3 (shift filtering):
   - Added shift-based filtering: orders/requests only from current shift
   - Added getShiftStartTime helper (supports overnight shifts)
   - Filters use partner.working_hours to determine shift boundaries
   
   CHANGES in v2.7.2 (hotfix):
   - Fixed duplicate "Стол" in group header (removed prefix, displayName already contains full label)
   - Fixed empty state condition for non-kitchen (check finalGroups + finalRequests, not visibleOrders)
   
   CHANGES in v2.7.1 (tabs + overdue + favorites filter):
   - Added Active/Completed tabs (non-kitchen only)
   - Added overdue badge (red clock) on orders waiting too long
   - Added "★ Мои" favorites filter toggle
   - Added ★ button on ServiceRequests
   - Added "Закрыть стол" button when all orders ready
   
   CHANGES in v2.7.0 (grouping):
   - OrderGroupCard: hall grouped by table, pickup/delivery individual
   - Favorites format: plain IDs → prefixed keys (table:id)
   - Sorted by oldest unaccepted order
   - Auto-expand first 5 + favorites
   - Kitchen unchanged (flat list)
   
   CHANGES in v2.6.6 (hardening):
   - Stage ID сравнения теперь через getLinkId() везде (getStagesForOrder, getStatusConfig)
   - stagesMap собирается по нормализованным ключам
   - handleAction проверяет assignee через getAssigneeId() (не !order.assignee)
   
   CHANGES in v2.6.5 (hardening):
   - isOrderFree() теперь использует getLinkId() (унификация)
   - favorites нормализация: все ID приводятся к строке через getLinkId()
   - MyTablesModal использует getLinkId() для сравнений
   
   CHANGES in v2.6.4 (hotfix):
   - getAssigneeId() теперь использует getLinkId() (унификация)
   - Сброс guest-кэша при смене partnerId (защита от stale data)
   
   CHANGES in v2.6.3 (hotfix):
   - getLinkId() финальный: null-check (== null), консистентный String() везде
   
   CHANGES in v2.6.2 (hotfix):
   - getLinkId() типобезопасный: string/number/object/value-object
   
   CHANGES in v2.6.1 (hotfix):
   - getLinkId() расширен: теперь обрабатывает _id и value (не только id)
   - onCloseTable передаёт нормализованный tableSessionId
   
   CHANGES in v2.6 (P0 FIXES):
   - P0-1: Applied getLinkId() everywhere for order.table, order.stage_id, req.table
   - P0-2: Removed .list() from OrderStage query (consistent with other .filter() calls)
   - P0-3: Lazy loading for OrderItem (itemsOpen state + enabled flag) - fixes N+1 429
   - P0-4: Added loadedGuestIdsRef to prevent repeated SessionGuest requests on polling
   - P0-5: Added currentUserId fallback (id ?? _id ?? user_id ?? null)
   
   Previous changes (v2.5):
   - D1: Added order_number badge (gray) - NOT for kitchen
   - D1: Added guest name badge (blue) with batch loading - NOT for kitchen
   - D1: Added "Close table" button - NOT for kitchen
   - D1: Kitchen optimization: no SessionGuest requests
   - D1: getLinkId helper for normalizing link fields
   
   Previous changes (v2.4):
   - P1: Added OrderStage integration (dynamic stages instead of hardcoded STATUS_FLOW)
   - P1: getStatusConfig function with fallback to STATUS_FLOW
   - P1: Stage filtering by order channel (enabled_hall/pickup/delivery)
   - P1: Badge now shows stage.color when using OrderStage
   - P1: handleAction updates stage_id instead of status for new orders
   
   Previous changes (v2.3):
   - P0: Added CABINET_ACCESS_ROLES constant
   - P0: Added auto-bind for directors (if logged in + email matches)
   - P0: Added Cabinet button in header for directors after bind
   
   Previous changes (v2.2):
   - Added ProfileSheet with staff name, role, restaurant name
   - Moved "My Tables" (⭐) into ProfileSheet
   - Added role-based help instructions (waiter vs kitchen)
   - Added kitchen filter: kitchen only sees accepted/in_progress/ready orders
   - Simplified header: [👤] [🔔] [⚙️]
   - Added logout functionality
   
   Previous fixes (v2.1):
   - Rate limit fix (infinite loop prevention)
═══════════════════════════════════════════════════════════════════════════ */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Briefcase,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Clock,
  Hand,
  Loader2,
  RefreshCcw,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Utensils,
  UtensilsCrossed,
  AlertTriangle,
  X,
  User,
  Phone,
  MapPin,
  DollarSign,
  CheckCircle2,
  Lock,
  Receipt,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// D1: Import session helpers
import { getGuestDisplayName, closeSession, getOrCreateSession, getNextOrderNumber, markOrdersPaid } from "@/components/sessionHelpers";
// SESS-016: Import session cleanup job (auto-expire stale sessions)
import { runSessionCleanup } from "@/components/sessionCleanupJob";
// BUG-S76-01/02: i18n for OrderStage names
import { useI18n } from "@/components/i18n";
// RF-1 Bundle 4 (S434): canonical Russian pluralization (replaces local pluralRu @1727)
import { pluralizeRu as pluralRu } from "@/components/_shared/i18n/pluralizeRu";
import { useMenuData, useCategories, buildHallMenuProjection } from "@/components/_shared/hooks/useMenuCatalog";
// RF-1 Bundle 5 (S436): canonical browser storage helpers — replaces 10 local
// load*/save* functions @ ex-lines 948-1044 (getOrCreateDeviceId/loadNotifPrefs/
// saveNotifPrefs/loadPollingInterval/savePollingInterval/loadSortMode/
// saveSortMode/loadSortOrder/saveSortOrder/loadMyTables/saveMyTables). Audit
// ref: outputs/permanent/Pre_Release_Refactor_Audit.md v2.0 §Final Synth
// Bundle 5. Local function names + signatures preserved (delegating bodies).
import {
  getJSON,
  setJSON,
  getString,
  setString,
} from "@/components/_shared/storage/safeStorage";
import RateLimitScreen from "@/components/staffOrdersMobile/screens/RateLimitScreen";
import LockedScreen from "@/components/staffOrdersMobile/screens/LockedScreen";
import BindingScreen from "@/components/staffOrdersMobile/screens/BindingScreen";
import IconToggle from "@/components/staffOrdersMobile/controls/IconToggle";
import RequestCard from "@/components/staffOrdersMobile/cards/RequestCard";
import OrderCard from "@/components/staffOrdersMobile/cards/OrderCard";
import OrderGroupCard from "@/components/staffOrdersMobile/cards/OrderGroupCard";
import {
  buildOrderItemsStateMap,
  loadOrderItemsForOrders,
} from "@/components/staffOrdersMobile/orderItemHelpers";
import MyTablesModal from "@/components/staffOrdersMobile/modals/MyTablesModal";
import CloseTableConfirmDialog from "@/components/staffOrdersMobile/modals/CloseTableConfirmDialog";
import BannerNotification from "@/components/staffOrdersMobile/overlays/BannerNotification";
import ProfileSheet from "@/components/staffOrdersMobile/sheets/ProfileSheet";
import NotificationSheet from "@/components/staffOrdersMobile/sheets/NotificationSheet";
import SettingsPanel from "@/components/staffOrdersMobile/sheets/SettingsPanel";

/* ═══════════════════════════════════════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════════════════════════════════════ */

// FALLBACK: Used when order has no stage_id or stages not loaded
const STATUS_FLOW = {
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

// FIX SO-S89-01 (v2): OrderStage.name may contain raw i18n keys like "orderprocess.default.new"
// Map known keys AND short names to Russian display names as fallback
const STAGE_NAME_FALLBACKS = {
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

function getStageName(stage, t) {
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

const REQUEST_TYPE_LABELS = {
  call_waiter: "\u041F\u043E\u0437\u0432\u0430\u0442\u044C \u043E\u0444\u0438\u0446\u0438\u0430\u043D\u0442\u0430",
  bill: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0447\u0451\u0442",
  napkins: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u0441\u0430\u043B\u0444\u0435\u0442\u043A\u0438",
  menu: "\u041F\u0440\u0438\u043D\u0435\u0441\u0442\u0438 \u043C\u0435\u043D\u044E",
  other: "\u0414\u0440\u0443\u0433\u043E\u0439 \u0437\u0430\u043F\u0440\u043E\u0441",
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

const HALL_CHIP_STYLES = {
  red:   "bg-red-50 border-red-300 text-red-600",
  blue:  "bg-blue-50 border-blue-300 text-blue-600",
  green: "bg-green-50 border-green-300 text-green-600",
  amber: "bg-amber-50 border-amber-300 text-amber-600",
  gray:  "bg-slate-100 border-slate-300 text-slate-500",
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
  return new Date(safeParseDate(dateStr)).toLocaleTimeString("ru", { hour: "2-digit", minute: "2-digit" });
}

function getAgeMinutes(dateStr) {
  return Math.max(0, Math.floor((Date.now() - safeParseDate(dateStr).getTime()) / 60000));
}

function getUrgencyLevel(ageMin) {
  if (!Number.isFinite(ageMin) || ageMin <= 0) return 'calm';
  if (ageMin >= 6) return 'danger';
  if (ageMin >= 3) return 'warning';
  return 'calm';
}
const URGENCY_IDENTITY_STYLE = {
  calm:    { background: '#F2F2F7', border: '1.5px solid #D9D9E0' },
  warning: { background: '#FFF1DD' },
  danger:  { background: '#FFE8E5' },
};
const SCS_CHIP_STYLES = {
  green: { background: '#34c75920', color: '#30a14e' },
  red:   { background: '#ff3b3020', color: '#ff3b30' },
  blue:  { background: '#007aff20', color: '#007aff' },
  gray:  { background: '#f2f2f7',   color: '#8e8e93' },
};
const SCS_SOLID_CHIP = {
  green: { background: '#34c759', color: '#fff' },
  red:   { background: '#ff3b30', color: '#fff' },
  blue:  { background: '#007aff', color: '#fff' },
};

function stripTablePrefix(label) {
  if (!label) return "";
  return String(label).replace(/^\s*\u0421\u0442\u043E\u043B\s*/i, "").trim();
}

function extractGuestMarker(label) {
  if (!label) return null;
  const match = String(label).match(/(\d+)/);
  return match ? match[1] : null;
}

const isWaiterOpenedTable = (group) => {
  if (group.type !== 'table') return false;
  return group.orders?.some((o) => o.submitter_role === 'waiter') ?? false;
};

const ROLE_LABELS = {
  partner_staff: "Официант",
  kitchen: "Кухня",
  partner_manager: "Менеджер",
  director: "Директор",
  managing_director: "Управляющий директор",
};

const DEVICE_ID_STORAGE_KEY = "menuapp_staff_device_id";
const NOTIF_PREFS_STORAGE_KEY = "menuapp_staff_notif_prefs_v2";
const POLLING_INTERVAL_KEY = "menuapp_staff_polling_interval";
const SORT_MODE_KEY = "menuapp_staff_sort_mode";
const SORT_ORDER_KEY = "menuapp_staff_sort_order";

// P0: Роли с доступом к кабинету
const CABINET_ACCESS_ROLES = ['director', 'managing_director'];

// V2-05: Table-level status color/style mapping (Sprint A)
const TABLE_STATUS_STYLES = {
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
const TABLE_STATUS_SORT_PRIORITY = {
  BILL_REQUESTED: 0,
  STALE: 0,
  NEW: 1,
  READY: 2,
  ALL_SERVED: 3,
  PREPARING: 4,
};

const ALL_CHANNELS = ["hall", "pickup", "delivery"];
const ALL_ASSIGN_FILTERS = ["mine", "others", "free"];

const POLLING_OPTIONS = [
  { value: 5000, label: "5с" },
  { value: 15000, label: "15с" },
  { value: 30000, label: "30с" },
  { value: 60000, label: "60с" },
  { value: 0, label: "Вручную" },
];

const DEFAULT_POLLING_INTERVAL = 15000;
const DEFAULT_SORT_MODE = "priority";
const DEFAULT_SORT_ORDER = "newest";

/* ═══════════════════════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════════════════════ */

// S404 #519 — canonical v1.5 (S388 audit Final Synth, Bundle 1 LOCKED S393).
// Status fast-path closes T1 INCONCLUSIVE from S395 (B44 SDK throws {status:429}
// without .message; previous shape-blind impl missed 6/13 realistic error shapes).
function isRateLimitError(error) {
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

function shouldRetry(failureCount, error) {
  if (isRateLimitError(error)) return false;
  return failureCount < 2;
}

// SOM-BUG-S270-01: Sequential batch to prevent B44 429 on bulk operations.
const BATCH_DELAY_MS = 120;
async function runBatchSequential(items, fn, { delayMs = BATCH_DELAY_MS } = {}) {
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

function getRecordId(record) {
  return getLinkId(record?.id) || getLinkId(record?._id);
}

function isRecordForPartner(record, partnerId) {
  return !partnerId || getLinkId(record?.partner) === partnerId;
}

// S658 C1 - Base44 subscription event helpers (realtime-primary).
// F4 (Codex P2): event.data is preferred; event.record is defensive legacy support.
// F2 (Codex P1): dedup uses record-level version timestamps before event timestamps.
function normalizeBase44Event(rawEvent) {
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

function getEventVersionTimestamp(event, record) {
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

function applySubscribedRecord(records, rawEvent, shouldKeepRecord) {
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

function getSubscriptionCleanup(subscription) {
  if (typeof subscription === "function") return subscription;
  if (typeof subscription?.unsubscribe === "function") {
    return () => subscription.unsubscribe();
  }
  return null;
}

function shouldProcessSubscriptionEvent(lastSeenMap, entityName, event) {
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
const uniqueGuests = (orders) => new Set(orders.map(o => getLinkId(o.guest))).size;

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

/**
 * Calculate when current shift started based on working_hours
 * @param {Object} workingHours - partner.working_hours object
 * @returns {Date} - shift start datetime
 */
function getShiftStartTime(workingHours) {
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


function formatRelativeTime(dateStr) {
  const date = safeParseDate(dateStr);
  return formatDistanceToNow(date, { addSuffix: true, locale: ru });
}

function genDeviceId() {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID();
  } catch { /* ignore */ }
  return `dev_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

// RF-1 Bundle 5 (S436): 10 storage functions below now delegate to canonical
// helpers @/components/_shared/storage/safeStorage (imported above). Function
// names + signatures preserved — all callsites unchanged.

function getOrCreateDeviceId() {
  const existing = getString(DEVICE_ID_STORAGE_KEY, null);
  if (existing) return existing;
  const id = genDeviceId();
  setString(DEVICE_ID_STORAGE_KEY, id);
  return id;
}

function loadNotifPrefs() {
  const defaults = { enabled: true, sound: false, vibrate: true, system: false };
  const stored = getJSON(NOTIF_PREFS_STORAGE_KEY, null);
  return stored ? { ...defaults, ...stored } : defaults;
}

function saveNotifPrefs(prefs) {
  setJSON(NOTIF_PREFS_STORAGE_KEY, prefs);
}

function loadPollingInterval() {
  const raw = getString(POLLING_INTERVAL_KEY, null, { storage: "session" });
  if (!raw) return DEFAULT_POLLING_INTERVAL;
  const val = parseInt(raw, 10);
  if (POLLING_OPTIONS.some((o) => o.value === val)) return val;
  return DEFAULT_POLLING_INTERVAL;
}

function savePollingInterval(val) {
  setString(POLLING_INTERVAL_KEY, String(val), { storage: "session" });
}

function loadSortMode() {
  const raw = getString(SORT_MODE_KEY, null, { storage: "session" });
  if (raw === "priority" || raw === "time") return raw;
  return DEFAULT_SORT_MODE;
}

function saveSortMode(val) {
  setString(SORT_MODE_KEY, val, { storage: "session" });
}

function loadSortOrder() {
  const raw = getString(SORT_ORDER_KEY, null, { storage: "session" });
  if (raw === "newest" || raw === "oldest") return raw;
  return DEFAULT_SORT_ORDER;
}

function saveSortOrder(val) {
  setString(SORT_ORDER_KEY, val, { storage: "session" });
}

function getMyTablesKey(userIdOrToken) {
  return `staff_my_tables_${userIdOrToken || "anon"}`;
}

function loadMyTables(userIdOrToken) {
  return getJSON(getMyTablesKey(userIdOrToken), []);
}

function saveMyTables(userIdOrToken, tables) {
  setJSON(getMyTablesKey(userIdOrToken), tables);
}

function tryVibrate(enabled) {
  if (!enabled) return;
  try {
    if (navigator?.vibrate) navigator.vibrate(60);
  } catch { /* ignore */ }
}

function createBeep() {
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

function canUseNotifications() {
  try {
    return typeof Notification !== "undefined";
  } catch {
    return false;
  }
}

function clearAllStaffData() {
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
function getStagesForOrder(order, stages) {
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
function computeTableStatus(group, activeRequests, getStatusConfig) {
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

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */

export default function StaffOrdersMobile() {
  const queryClient = useQueryClient();
  const { t } = useI18n(); // BUG-S76-01/02: translate stage names

  const [urlParams] = useState(() => new URLSearchParams(window.location.search));
  const token = urlParams.get("token");
  const isTokenMode = !!token;

  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const didBindRef = useRef(false);
  const didUpdateLastActiveRef = useRef(false);
  const didAutoBindRef = useRef(false);
  
  // P0-4: Ref to track loaded guest IDs (prevents re-fetching on each poll)
  const loadedGuestIdsRef = useRef(new Set());

  // S658 C9-ref: 30s cooldown gate for RateLimitScreen onRetry.
  const rateLimitRetryCooldownRef = useRef(0);

  const [rateLimitHit, setRateLimitHit] = useState(false);

  const [toastMsg, setToastMsg] = useState(null);
  const toastTimerRef = useRef(null);
  const showToast = (msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 1400);
  };
  useEffect(() => () => toastTimerRef.current && clearTimeout(toastTimerRef.current), []);
  const [markingPaidGroupId, setMarkingPaidGroupId] = useState(null);

  const [selectedTypes, setSelectedTypes] = useState(() => [...ALL_CHANNELS]);
  const [assignFilters, setAssignFilters] = useState(() => [...ALL_ASSIGN_FILTERS]);
  
  const [sortMode, setSortMode] = useState(() => loadSortMode());
  const [sortOrder, setSortOrder] = useState(() => loadSortOrder());
  
  const [manualRefreshTs, setManualRefreshTs] = useState(null);
  useEffect(() => {
    if (!manualRefreshTs) return undefined;
    const timer = setTimeout(() => setManualRefreshTs(null), 2100);
    return () => clearTimeout(timer);
  }, [manualRefreshTs]);

  const [pollingInterval, setPollingInterval] = useState(() => loadPollingInterval());
  const [liveSubscriptionsReady, setLiveSubscriptionsReady] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // D1-005: State for batch-loaded guests
  const [guestsMap, setGuestsMap] = useState({});

  const handleChangePollingInterval = (val) => {
    setPollingInterval(val);
    savePollingInterval(val);
    showToast(val === 0 ? "Ручное обновление" : `Авто ${val / 1000}с`);
  };

  const handleChangeSortMode = (mode) => {
    setSortMode(mode);
    saveSortMode(mode);
    showToast(mode === "priority" ? "По приоритету" : "По времени");
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => {
      const next = prev === "newest" ? "oldest" : "newest";
      saveSortOrder(next);
      showToast(next === "newest" ? "Сначала новые" : "Сначала старые");
      return next;
    });
  };

  const lastFilterChangeRef = useRef(0);

  const [notifPrefs, setNotifPrefs] = useState(() => loadNotifPrefs());
  const [notifDot, setNotifDot] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  
  const [notifiedOrderIds, setNotifiedOrderIds] = useState(() => new Set());

  // V2-09: Sprint D — Banner notification state
  const [bannerData, setBannerData] = useState(null);
  const bannerIdCounter = useRef(0);

  // v3.6.0: Close table confirmation dialog state
  const [closeTableConfirm, setCloseTableConfirm] = useState(null); // { sessionId, tableName } | null
  const [undoToast, setUndoToast] = useState(null); // lifted from OrderGroupCard — survives card unmount

  // NS-675 Б6.2 — Waiter ordering drawer state (S594 v2)
  const [waiterDrawerOpen, setWaiterDrawerOpen] = useState(false);
  const [waiterStep, setWaiterStep] = useState(1); // 1=table, 2=menu, 3=review
  const [waiterTableId, setWaiterTableId] = useState(null);
  const [waiterCart, setWaiterCart] = useState([]); // [{dishId, name, price, quantity}]
  const [waiterComment, setWaiterComment] = useState('');
  const [waiterDishSearch, setWaiterDishSearch] = useState('');
  const [waiterDiscardConfirmOpen, setWaiterDiscardConfirmOpen] = useState(false);
  const [waiterSubmitting, setWaiterSubmitting] = useState(false);
  const waiterInFlightRef = useRef(false); // S594 v2 КП P1 — atomic double-submit guard
  const waiterIdempotencyKeyRef = useRef(null); // S594 v2 КП P1 — reuse key per in-flight attempt
  const waiterDishSearchInputRef = useRef(null);

  const waiterCartDishCount = useMemo(
    () => waiterCart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    [waiterCart]
  );

  const discardWaiterDrawer = useCallback(() => {
    setWaiterDiscardConfirmOpen(false);
    setWaiterDrawerOpen(false);
    setWaiterStep(1);
    setWaiterTableId(null);
    setWaiterCart([]);
    setWaiterComment('');
    setWaiterDishSearch('');
    waiterIdempotencyKeyRef.current = null;
  }, []);

  const requestWaiterDrawerDismiss = useCallback(() => {
    if (waiterSubmitting) return;
    if (waiterCart.length > 0) {
      setWaiterDiscardConfirmOpen(true);
      return;
    }
    discardWaiterDrawer();
  }, [discardWaiterDrawer, waiterCart.length, waiterSubmitting]);

  const openWaiterDishDrawerForTable = useCallback((tableId) => {
    if (!tableId || waiterSubmitting) return;
    setWaiterDiscardConfirmOpen(false);
    setWaiterTableId(tableId);
    setWaiterStep(2);
    setWaiterCart([]);
    setWaiterComment('');
    setWaiterDishSearch('');
    waiterIdempotencyKeyRef.current = null;
    setWaiterDrawerOpen(true);
  }, [waiterSubmitting]);

  const updateNotifPrefs = (patch) => {
    setNotifPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveNotifPrefs(next);
      return next;
    });
  };

  const audioRef = useRef(null);
  const audioUnlockedRef = useRef(false);
  useEffect(() => {
    audioRef.current = createBeep();
  }, []);
  const unlockAudio = async () => {
    if (audioUnlockedRef.current) return;
    audioUnlockedRef.current = true;
    if (audioRef.current?.resume) await audioRef.current.resume();
  };
  useEffect(() => {
    const h = () => {
      unlockAudio();
      window.removeEventListener("pointerdown", h);
    };
    window.addEventListener("pointerdown", h, { passive: true });
    return () => window.removeEventListener("pointerdown", h);
  }, []);

  // SESS-016: Auto-expire stale sessions (runs every 5 min while page is open)
  useEffect(() => {
    const cleanup = async () => {
      try {
        const result = await runSessionCleanup({ dryRun: false });
        if (result.expired > 0 || result.skipped_stale > 0 || result.errors.length > 0) {
          console.log('[SessionCleanup]', result);
        }
      } catch (err) {
        console.log('[SessionCleanup] error:', err.message);
      }
    };
    cleanup();
    const interval = setInterval(cleanup, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const ownMutationRef = useRef(null);
  const trackOwnMutation = (orderId, nextStatus) => {
    ownMutationRef.current = { orderId, nextStatus, ts: Date.now() };
  };

  const { data: links, isLoading: loadingToken, error: linkError } = useQuery({
    queryKey: ["staffLink", token],
    queryFn: () => base44.entities.StaffAccessLink.filter({ token }),
    enabled: !!token,
    retry: shouldRetry,
  });

  useEffect(() => {
    if (linkError && isRateLimitError(linkError)) {
      queryClient.cancelQueries();
      setRateLimitHit(true);
    }
  }, [linkError]);

  const link = links?.[0];

  const { data: currentUser, isLoading: loadingUser, error: userError } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
    retry: shouldRetry,
    enabled: !isTokenMode || (!!link && CABINET_ACCESS_ROLES.includes(link.staff_role) && !link.invited_user && !!link.invite_email),
  });

  useEffect(() => {
    if (userError && isRateLimitError(userError)) {
      queryClient.cancelQueries();
      setRateLimitHit(true);
    }
  }, [userError]);

  // P0-5: Safe currentUserId with fallback chain
  const currentUserId = currentUser?.id ?? currentUser?._id ?? currentUser?.user_id ?? null;

  const effectiveUserId = useMemo(() => {
    if (isTokenMode && link?.id) return link.id;
    if (currentUserId) return currentUserId;
    return null;
  }, [isTokenMode, link?.id, currentUserId]);

  const userOrTokenId = useMemo(() => {
    if (isTokenMode && link?.id) return `token_${link.id}`;
    if (currentUserId) return `user_${currentUserId}`;
    // P0-5: Fallback to email for localStorage key if no id
    if (currentUser?.email) return `email_${currentUser.email}`;
    return "anon";
  }, [isTokenMode, link?.id, currentUserId, currentUser?.email]);

  const [favorites, setFavorites] = useState([]);
  const [myTablesOpen, setMyTablesOpen] = useState(false);
  const favoritesInitializedRef = useRef(false);

  // v2.7.0: Expanded groups state
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  // v2.7.1: Tabs and favorites filter state
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'completed'
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);

  // v4.0.0: Expand/collapse — max 1 expanded card at a time
  const [expandedGroupId, setExpandedGroupId] = useState(null);
  const autoExpandedInitialRef = useRef(false);

  useEffect(() => {
    if (favoritesInitializedRef.current) return;
    if (userOrTokenId === "anon") return;
    
    // v2.7.0: Helper to normalize favorites array with prefix migration
    const normalizeFavorites = (arr) => 
      (arr || []).map(item => {
        const id = getLinkId(item);
        if (!id) return null;
        if (!id.includes(':')) return `table:${id}`; // migrate old format
        return id;
      }).filter(Boolean);
    
    if (isTokenMode && link) {
      favoritesInitializedRef.current = true;
      if (Array.isArray(link.favorite_tables) && link.favorite_tables.length > 0) {
        setFavorites(normalizeFavorites(link.favorite_tables));
      } else {
        setFavorites(normalizeFavorites(loadMyTables(userOrTokenId)));
      }
    } else if (!isTokenMode && currentUser) {
      favoritesInitializedRef.current = true;
      setFavorites(normalizeFavorites(loadMyTables(userOrTokenId)));
    }
  }, [userOrTokenId, isTokenMode, link, currentUser]);

  const updateLinkMutation = useMutation({
    mutationFn: ({ id, payload }) => base44.entities.StaffAccessLink.update(id, payload),
    onSuccess: (_data, vars) => {
      const keys = Object.keys(vars?.payload || {});
      const needRefetch = keys.includes("bound_device_id") || 
                          keys.includes("is_active") ||
                          keys.includes("favorite_tables") ||
                          keys.includes("invited_user");
      if (needRefetch) {
        queryClient.invalidateQueries({ queryKey: ["staffLink", token] });
      }
    },
    onError: (err) => {
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      }
    },
  });

  // v2.7.0: Updated signature to (type, id)
  const toggleFavorite = useCallback((type, id) => {
    const normalizedId = getLinkId(id);
    if (!normalizedId) return;
    const key = `${type}:${normalizedId}`;
    
    setFavorites((prev) => {
      const next = prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key];
      
      saveMyTables(userOrTokenId, next);
      
      if (isTokenMode && link?.id) {
        updateLinkMutation.mutate({
          id: link.id,
          payload: { favorite_tables: next },
        });
      }
      
      return next;
    });
  }, [userOrTokenId, isTokenMode, link?.id, updateLinkMutation]);

  // v2.7.0: Helper to check if item is favorite
  const isFavorite = useCallback((type, id) => 
    favorites.includes(`${type}:${id}`), [favorites]);

  const clearAllFavorites = () => {
    setFavorites([]);
    saveMyTables(userOrTokenId, []);
    
    if (isTokenMode && link?.id) {
      updateLinkMutation.mutate({
        id: link.id,
        payload: { favorite_tables: [] },
      });
    }
    
    showToast("Столы очищены");
  };
  
  const clearNotified = (orderId) => {
    setNotifiedOrderIds((prev) => {
      const next = new Set(prev);
      next.delete(orderId);
      return next;
    });
  };

  const effectiveRole = isTokenMode ? link?.staff_role : currentUser?.user_role;
  const isKitchen = effectiveRole === "kitchen";
  const staffName = isTokenMode ? link?.staff_name : currentUser?.full_name;

  const tokenState = useMemo(() => {
    if (!isTokenMode) return "no_token";
    if (loadingToken) return "loading_link";
    if (!link || !link.is_active) return "inactive";
    const bound = String(link.bound_device_id || "").trim();
    if (!bound) return "bind_needed";
    if (bound !== deviceId) return "locked";
    return "ok";
  }, [isTokenMode, loadingToken, link, deviceId]);

  useEffect(() => {
    didBindRef.current = false;
  }, [token]);

  useEffect(() => {
    if (!isTokenMode || !link || tokenState !== "bind_needed" || didBindRef.current || rateLimitHit) return;
    didBindRef.current = true;
    updateLinkMutation.mutate({
      id: link.id,
      payload: { bound_device_id: deviceId, bound_at: new Date().toISOString(), last_used_at: new Date().toISOString() },
    });
  }, [isTokenMode, link?.id, tokenState, deviceId, rateLimitHit]);

  const linkIdRef = useRef(null);
  useEffect(() => {
    linkIdRef.current = link?.id || null;
  }, [link?.id]);

  useEffect(() => {
    if (!isTokenMode || tokenState !== "ok" || rateLimitHit) return;
    
    const tick = () => {
      const currentLinkId = linkIdRef.current;
      if (!currentLinkId) return;
      base44.entities.StaffAccessLink.update(currentLinkId, { 
        last_used_at: new Date().toISOString() 
      }).catch((err) => {
        if (isRateLimitError(err)) {
          queryClient.cancelQueries();
          setRateLimitHit(true);
        }
      });
    };
    
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, [isTokenMode, tokenState, rateLimitHit, queryClient]);

  // Global undo handler — works after OrderGroupCard unmounts
  const handleUndoGlobal = () => {
    if (!undoToast) return;
    clearTimeout(undoToast.timerId);
    undoToast.onUndo();
    setUndoToast(null);
  };

  useEffect(() => {
    if (didUpdateLastActiveRef.current) return;
    if (!isTokenMode || !link?.id || tokenState !== "ok" || rateLimitHit) return;
    
    didUpdateLastActiveRef.current = true;
    
    base44.entities.StaffAccessLink.update(link.id, {
      last_active_at: new Date().toISOString()
    }).catch((err) => {
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      }
    });
  }, [isTokenMode, link?.id, tokenState, rateLimitHit, queryClient]);

  // P0: Авто-bind для директоров - P0-5: only if currentUserId exists
  useEffect(() => {
    if (!isTokenMode || !link || tokenState !== "ok" || rateLimitHit) return;
    if (!currentUserId || !currentUser?.email) return; // P0-5: check currentUserId, not currentUser?.id
    if (didAutoBindRef.current) return;
    
    if (!CABINET_ACCESS_ROLES.includes(link.staff_role)) return;
    if (link.invited_user) return;
    if (!link.invite_email) return;
    
    const userEmail = currentUser.email.toLowerCase().trim();
    const inviteEmail = link.invite_email.toLowerCase().trim();
    if (userEmail !== inviteEmail) return;
    
    didAutoBindRef.current = true;
    
    base44.entities.StaffAccessLink.update(link.id, {
      invited_user: currentUserId, // P0-5: use currentUserId, not currentUser.id
      invite_accepted_at: new Date().toISOString()
    }).then(() => {
      showToast("Доступ к кабинету активирован");
      queryClient.invalidateQueries({ queryKey: ["staffLink", token] });
    }).catch((err) => {
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      }
    });
  }, [isTokenMode, link, tokenState, currentUser, currentUserId, rateLimitHit, token, queryClient]);

  const handleLogout = () => {
    if (isTokenMode && link?.id) {
      updateLinkMutation.mutate({
        id: link.id,
        payload: { bound_device_id: null, bound_at: null },
      });
    }
    
    clearAllStaffData();
    showToast("Выход выполнен");
    setTimeout(() => {
      window.location.href = "/";
    }, 500);
  };

  const gateView = useMemo(() => {
    if (rateLimitHit) {
      return (
        <RateLimitScreen
          onRetry={() => {
            const now = Date.now();
            if (rateLimitRetryCooldownRef.current && now - rateLimitRetryCooldownRef.current < 30_000) {
              showToast("Повторите через 30с");
              return;
            }
            rateLimitRetryCooldownRef.current = now;
            setRateLimitHit(false);
            didBindRef.current = false;
            didUpdateLastActiveRef.current = false;
            didAutoBindRef.current = false;
            loadedGuestIdsRef.current = new Set(); // P0-4: reset loaded guests on retry
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["serviceRequests"] });
            queryClient.invalidateQueries({ queryKey: ["openSessions"] });
          }}
        />
      );
    }
    if (loadingToken || loadingUser) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      );
    }
    if (isTokenMode) {
      if (tokenState === "locked") return <LockedScreen />;
      if (tokenState === "bind_needed" || updateLinkMutation.isPending) return <BindingScreen />;
      if (tokenState !== "ok") {
        return (
          <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
            <Card className="p-6 text-center text-red-500">Ссылка недействительна.</Card>
          </div>
        );
      }
    }
    if (!token && !currentUser) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 text-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">Необходимо войти</h1>
            <p className="text-slate-500 text-sm">Доступ по приглашению или ссылке ресторана.</p>
          </div>
        </div>
      );
    }
    if (!token) {
      const role = currentUser?.user_role;
      const valid = ["admin", "partner_owner", "partner_manager", "partner_staff", "kitchen", "director", "managing_director"];
      if (!role || !valid.includes(role)) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 text-center">
            <div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">Нет доступа</h1>
              <p className="text-slate-500 text-sm">Роль не настроена.</p>
            </div>
          </div>
        );
      }
      if (["partner_staff", "kitchen", "partner_owner", "partner_manager", "director", "managing_director"].includes(role) && !currentUser.partner) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 text-center">
            <div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">Нет доступа</h1>
              <p className="text-slate-500 text-sm">Ресторан не выбран.</p>
            </div>
          </div>
        );
      }
    }
    return null;
  }, [loadingToken, token, loadingUser, isTokenMode, tokenState, updateLinkMutation.isPending, currentUser, rateLimitHit]);

  const partnerId = useMemo(() => {
    if (isTokenMode) return link?.partner || null;
    return currentUser?.partner || null;
  }, [isTokenMode, link?.partner, currentUser?.partner]);

  const canFetch = useMemo(() => {
    if (isTokenMode) return tokenState === "ok";
    return !!currentUser;
  }, [isTokenMode, tokenState, currentUser]);

  const { data: partnerData } = useQuery({
    queryKey: ["partner", partnerId],
    queryFn: () => base44.entities.Partner.filter({ id: partnerId }),
    enabled: canFetch && !!partnerId,
    retry: shouldRetry,
    select: (data) => data?.[0],
  });
  const partnerName = partnerData?.name || "Ресторан";

  const shiftStartTime = useMemo(() => {
    return getShiftStartTime(partnerData?.working_hours);
  }, [partnerData?.working_hours]);

  const { data: tables } = useQuery({
    queryKey: ["tables", partnerId],
    queryFn: () => (partnerId ? base44.entities.Table.filter({ partner: partnerId }) : base44.entities.Table.list()),
    enabled: canFetch,
    retry: shouldRetry,
  });
  const tableMap = useMemo(
    () => tables?.reduce((acc, t) => ({ ...acc, [t.id]: { name: t.name, zone_name: t.zone_name } }), {}) || {},
    [tables]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  // P0-2: FIXED - removed .list() to be consistent with other .filter() calls
  // ═══════════════════════════════════════════════════════════════════════════
  const { data: orderStages = [], error: stagesError } = useQuery({
    queryKey: ["orderStages", partnerId],
    queryFn: () => base44.entities.OrderStage.filter({ 
      partner: partnerId, 
      is_active: true 
    }), // P0-2: removed .list()
    enabled: canFetch && !!partnerId && !rateLimitHit,
    staleTime: 60000, // 1 minute — stages rarely change
    retry: shouldRetry,
  });

  useEffect(() => {
    if (stagesError && isRateLimitError(stagesError)) {
      queryClient.cancelQueries();
      setRateLimitHit(true);
    }
  }, [stagesError]);

  // Sorted stages by sort_order
  const sortedStages = useMemo(() => {
    return [...orderStages].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  }, [orderStages]);

  // Map for quick lookup by ID
  // Map for quick lookup by normalized ID
  const stagesMap = useMemo(() => {
    return orderStages.reduce((acc, stage) => {
      const normalizedId = getLinkId(stage.id);
      if (normalizedId) {
        acc[normalizedId] = stage;
      }
      return acc;
    }, {});
  }, [orderStages]);

  /**
   * Gets status configuration for an order (ORD-005, ORD-009)
   * Priority: stage_id → fallback to STATUS_FLOW
   * P0-1: Uses normalized stageId
   */
  const getStatusConfig = useCallback((order) => {
    // P0-1: Normalize stage_id before lookup
    const stageId = getLinkId(order.stage_id);
    
    // Priority 1: If stage_id exists and stage is found
    if (stageId && stagesMap[stageId]) {
      const stage = stagesMap[stageId];
      
      // Filter stages by order channel (ORD-001, ORD-003)
      const relevantStages = getStagesForOrder(order, sortedStages);
      
      // Find current stage index and next stage (normalize stage.id for comparison)
      const currentIndex = relevantStages.findIndex(s => getLinkId(s.id) === stageId);
      const nextStage = currentIndex >= 0 && currentIndex < relevantStages.length - 1
        ? relevantStages[currentIndex + 1]
        : null;
      
      // Determine if this is first or finish stage
      const isFirstStage = stage.internal_code === 'start' || currentIndex === 0;
      const isFinishStage = stage.internal_code === 'finish' || currentIndex === relevantStages.length - 1;
      const nextIsFinish = nextStage && (
        nextStage.internal_code === 'finish' ||
        (currentIndex + 1) === relevantStages.length - 1
      );
      const directServeFromStart = isFirstStage && nextIsFinish && relevantStages.length <= 2;

      return {
        label: getStageName(stage, t),
        color: stage.color,
        actionLabel: nextStage ? (nextIsFinish ? 'Выдать' : `→ ${getStageName(nextStage, t)}`) : null,
        nextStageId: nextStage?.id || null,
        derivedNextStatus: (() => {
          if (!nextStage) return null;
          const nextIsLast = currentIndex + 1 === relevantStages.length - 1;
          if (directServeFromStart) return 'served';
          if (isFirstStage) return 'accepted';
          if (nextIsLast) return 'served';
          return 'in_progress';
        })(),
        nextStatus: null, // don't use old status
        badgeClass: '', // will use inline style with color
        isStageMode: true,
        isFirstStage,
        isFinishStage,
      };
    }
    
    // Priority 2: Fallback to STATUS_FLOW
    const flow = STATUS_FLOW[order.status];
    return {
      label: flow?.label || STAGE_NAME_FALLBACKS[order.status] || order.status,
      color: null,
      actionLabel: flow?.actionLabel || null,
      nextStageId: null,
      nextStatus: flow?.nextStatus || null,
      badgeClass: flow?.badgeClass || "bg-slate-100",
      isStageMode: false,
      isFirstStage: order.status === 'new',
      isFinishStage: order.status === 'ready' || order.status === 'served',
    };
  }, [stagesMap, sortedStages, t]);

  // S658 C2: polling runs only as fallback; healthy subscriptions disable it.
  const effectivePollingInterval = (() => {
    if (rateLimitHit) return false;
    if (liveSubscriptionsReady) return false;
    if (pollingInterval === 0) return false;
    return pollingInterval;
  })();

  const {
    data: orders,
    isLoading: loadingOrders,
    isError: ordersError,
    error: ordersErrorObj,
    refetch: refetchOrders,
    dataUpdatedAt: ordersUpdatedAt,
  } = useQuery({
    queryKey: ["orders", partnerId],
    queryFn: () => (partnerId ? base44.entities.Order.filter({ partner: partnerId }) : base44.entities.Order.list("-created_date", 1000)),
    enabled: canFetch && !rateLimitHit,
    refetchInterval: effectivePollingInterval,
    refetchIntervalInBackground: false,
    retry: shouldRetry,
  });

  useEffect(() => {
    if (ordersErrorObj && isRateLimitError(ordersErrorObj)) {
      queryClient.cancelQueries();
      setRateLimitHit(true);
    }
  }, [ordersErrorObj]);

  const {
    data: allRequests,
    isError: requestsError,
    error: requestsErrorObj,
    refetch: refetchRequests,
    dataUpdatedAt: requestsUpdatedAt,
  } = useQuery({
    queryKey: ["serviceRequests", partnerId],
    queryFn: () => (partnerId ? base44.entities.ServiceRequest.filter({ partner: partnerId }) : base44.entities.ServiceRequest.list()),
    enabled: canFetch && !isKitchen && !rateLimitHit,
    refetchInterval: effectivePollingInterval,
    refetchIntervalInBackground: false,
    retry: shouldRetry,
  });

  useEffect(() => {
    if (requestsErrorObj && isRateLimitError(requestsErrorObj)) {
      queryClient.cancelQueries();
      setRateLimitHit(true);
    }
  }, [requestsErrorObj]);

  const { data: openSessions = [], refetch: refetchOpenSessions } = useQuery({
    queryKey: ["openSessions", partnerId],
    queryFn: () =>
      partnerId
        ? base44.entities.TableSession.filter({ partner: partnerId, status: 'open' })
        : base44.entities.TableSession.list(),
    enabled: canFetch && !!partnerId && !rateLimitHit,
    staleTime: 5_000,
    refetchInterval: effectivePollingInterval,
    refetchIntervalInBackground: false,
    retry: shouldRetry,
  });

  // S658 C6: realtime-primary subscriptions; polling remains fallback only.
  useEffect(() => {
    if (!canFetch || !partnerId || rateLimitHit) {
      setLiveSubscriptionsReady(false);
      return undefined;
    }

    const specs = [
      {
        name: "Order",
        entity: base44.entities.Order,
        queryKey: ["orders", partnerId],
        refetch: refetchOrders,
        shouldKeepRecord: (record) => isRecordForPartner(record, partnerId),
      },
      {
        name: "TableSession",
        entity: base44.entities.TableSession,
        queryKey: ["openSessions", partnerId],
        refetch: refetchOpenSessions,
        shouldKeepRecord: (record) =>
          isRecordForPartner(record, partnerId) && record?.status === "open",
      },
    ];

    if (!isKitchen) {
      specs.push({
        name: "ServiceRequest",
        entity: base44.entities.ServiceRequest,
        queryKey: ["serviceRequests", partnerId],
        refetch: refetchRequests,
        shouldKeepRecord: (record) => isRecordForPartner(record, partnerId),
      });
    }

    const cleanups = [];
    const lastSeenMap = new Map();
    let active = true;

    const handleEvent = (spec, rawEvent) => {
      if (!active) return;
      const event = normalizeBase44Event(rawEvent);
      if (!shouldProcessSubscriptionEvent(lastSeenMap, spec.name, event)) return;
      queryClient.setQueryData(spec.queryKey, (records) =>
        applySubscribedRecord(records, rawEvent, spec.shouldKeepRecord)
      );
    };

    try {
      for (const spec of specs) {
        if (typeof spec.entity?.subscribe !== "function") {
          throw new Error(`${spec.name}.subscribe unavailable`);
        }

        const subscription = spec.entity.subscribe((event) => handleEvent(spec, event));
        const cleanup = getSubscriptionCleanup(subscription);
        if (!cleanup) {
          throw new Error(`${spec.name}.subscribe did not return unsubscribe`);
        }
        cleanups.push(cleanup);
      }

      setLiveSubscriptionsReady(true);

      specs.forEach((spec) => {
        try { spec.refetch?.(); } catch { /* fallback polling still alive */ }
      });
    } catch (err) {
      active = false;
      cleanups.forEach((cleanup) => {
        try { cleanup(); } catch { /* ignore */ }
      });
      setLiveSubscriptionsReady(false);
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      } else {
        console.warn("[SOM] live subscriptions unavailable; using polling fallback", err);
      }
      return undefined;
    }

    const catchUpRefetch = () => {
      if (!active) return;
      specs.forEach((spec) => {
        try { spec.refetch?.(); } catch { /* ignore */ }
      });
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") catchUpRefetch();
    };
    const handleOnline = () => catchUpRefetch();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("online", handleOnline);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("online", handleOnline);
      cleanups.forEach((cleanup) => {
        try { cleanup(); } catch { /* already closed */ }
      });
      setLiveSubscriptionsReady(false);
    };
  }, [
    canFetch,
    partnerId,
    isKitchen,
    rateLimitHit,
    queryClient,
    refetchOrders,
    refetchRequests,
    refetchOpenSessions,
  ]);

  // NS-675 Б6.2 — Б6.0 hooks for waiter menu picker (S594 v2; only fetched when drawer opens)
  const { data: waiterDishes = [], isLoading: waiterDishesLoading } = useMenuData(partnerId, {
    enabled: !!partnerId && waiterDrawerOpen,
    retry: shouldRetry,
  });
  const { data: waiterCategories = [] } = useCategories(partnerId, {
    enabled: !!partnerId && waiterDrawerOpen,
    retry: shouldRetry,
  });
  const waiterMenuProjection = useMemo(
    () => buildHallMenuProjection(waiterDishes, waiterCategories),
    [waiterDishes, waiterCategories]
  );
  const filteredWaiterMenuProjection = useMemo(() => {
    const query = String(waiterDishSearch || '').trim().toLocaleLowerCase('ru-RU');
    if (!query) return waiterMenuProjection;

    const matchesDish = (dish) => String(dish?.name || '').toLocaleLowerCase('ru-RU').includes(query);
    const dishesByCategory = new Map();
    const categories = [];

    (waiterMenuProjection.categories || []).forEach((cat) => {
      const catId = getLinkId(cat.id ?? cat._id ?? cat);
      const matchingDishes = (waiterMenuProjection.dishesByCategory.get(catId) || []).filter(matchesDish);
      if (matchingDishes.length > 0) {
        categories.push(cat);
        dishesByCategory.set(catId, matchingDishes);
      }
    });

    const uncategorizedDishes = (waiterMenuProjection.uncategorizedDishes || []).filter(matchesDish);

    return {
      ...waiterMenuProjection,
      dishes: (waiterMenuProjection.dishes || []).filter(matchesDish),
      categories,
      dishesByCategory,
      uncategorizedDishes,
    };
  }, [waiterDishSearch, waiterMenuProjection]);

  // NS-675 Б6.2 — staff roles allowed to use waiter ordering FAB (S688 #807 — token links use link id)
  const STAFF_WAITER_ROLES = ['partner_staff', 'partner_manager', 'director', 'managing_director', 'partner_owner'];
  const waiterOrderAccessId = isTokenMode ? link?.id : currentUserId;
  const canUseWaiterOrder = !isKitchen && !!waiterOrderAccessId && STAFF_WAITER_ROLES.includes(effectiveRole);

  // NS-675 Б6.2 — Submit waiter order handler (S594 v2 — combined ССП P0 + КП P1 findings)
  // S594 v2 NOTE: created_by_user_id field inclusion CONDITIONAL on Fix 0 DevTools probe result.
  //   - If probe returned FIELD_PRESENT → include SessionGuest.created_by_user_id using currentUserId.
  //   - If probe returned FIELD_ABSENT → remove `created_by_user_id` line + add BACKLOG Б6.4 entry.
  const handleSubmitWaiterOrder = useCallback(async () => {
    // Atomic double-submit guard (КП P1 — useRef sync, не state which is async)
    if (waiterInFlightRef.current) return;
    if (!partnerId || !waiterTableId || waiterCart.length === 0 || !currentUserId || !partnerData) {
      showToast('Не хватает данных для отправки');
      return;
    }
    waiterInFlightRef.current = true;
    setWaiterSubmitting(true);

    // Reuse idempotency key per in-flight attempt (КП P1 — retry within same Submit reuses).
    // TODO Б6.4: для manual retry after timeout — реализовать retry queue который сохраняет
    //   idempotency_key в localStorage до confirmed server response. Текущий cut: каждый Submit
    //   click = новый key (resetted в catch path для следующей attempt).
    if (!waiterIdempotencyKeyRef.current) {
      waiterIdempotencyKeyRef.current = (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : `wo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    const idempotencyKey = waiterIdempotencyKeyRef.current;

    let proxyGuest = null;
    let orderRecord = null;
    try {
      const tableSession = await getOrCreateSession(waiterTableId, partnerId);
      if (!tableSession?.id) throw new Error('No table session');

      // Get next order_number + updated Partner counters (ССП P0 — match PublicMenu pattern)
      const { orderNumber, updatedCounters } = getNextOrderNumber(partnerData, 'hall');

      const existingGuests = await base44.entities.SessionGuest.filter({ session: tableSession.id });
      proxyGuest = await base44.entities.SessionGuest.create({
        session: tableSession.id,
        guest_number: (existingGuests?.length || 0) + 1,
        type: 'waiter_proxy',
        // S594 Fix 0 RESULT = FIELD_ABSENT (verified B44 admin UI 2026-05-06):
        // created_by_user_id field NOT deployed в SessionGuest schema → omitted.
        // Audit trail сохраняется через Order.waiter_id (Order entity Б6.1 поле).
        // Б6.4 BACKLOG: add created_by_user_id field в SessionGuest schema if multi-waiter audit needed.
      });

      // NaN safety clamp (ССП P1)
      const totalAmount = waiterCart.reduce(
        (sum, it) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 0),
        0
      );
      const startStage = sortedStages.find(s => s.internal_code === 'start') || sortedStages[0];
      orderRecord = await base44.entities.Order.create({
        partner: partnerId,
        order_type: 'hall',
        status: 'new',
        stage_id: startStage?.id || null,
        payment_status: 'unpaid',
        table: waiterTableId,
        table_session: tableSession.id,
        guest: proxyGuest.id,
        comment: waiterComment || undefined,
        total_amount: totalAmount,
        order_number: orderNumber, // S594 v2 ССП P0
        submitter_role: 'waiter',
        waiter_id: currentUserId, // S594 v2 КП P1 — was currentUser.id
        idempotency_key: idempotencyKey,
      });

      // Track own mutation (ССП P1 — prevent banner false-positive for self-created order)
      trackOwnMutation(orderRecord.id, 'new');

      // OrderItems batch create
      await Promise.all(waiterCart.map((item) =>
        base44.entities.OrderItem.create({
          order: orderRecord.id,
          dish: item.dishId,
          dish_name: item.name,
          dish_price: item.price,
          quantity: item.quantity,
          line_total: (Number(item.price) || 0) * (Number(item.quantity) || 0),
        })
      ));

      // Update Partner counters AFTER OrderItems success (ССП P0 — match PublicMenu L3895 pattern).
      // S594 v2.1 КП cross-check ССП: Partner.update fail после order persist НЕ должен fail submit
      // (order уже создан и виден staff'у). Wrap в nested try/catch + warning log.
      try {
        await base44.entities.Partner.update(partnerData.id, updatedCounters);
      } catch (counterErr) {
        console.warn('[WaiterOrder] Partner.update counters failed (order persisted OK):', counterErr);
        // Order уже создан + items + SessionGuest persisted; counter drift acceptable
        // (sequential order_number может skip если этот fail не recovered).
      }

      showToast('Заказ принят');
      discardWaiterDrawer();
      queryClient.invalidateQueries({ queryKey: ['orders', partnerId] });
      queryClient.invalidateQueries({ queryKey: ['openSessions', partnerId] });
      queryClient.invalidateQueries({ queryKey: ['partner', partnerId] }); // S594 v2 — refresh counters
    } catch (err) {
      console.error('[WaiterOrder] submit failed:', err);
      // Orphan SessionGuest cleanup (ССП P1) — best-effort, swallow secondary errors
      if (proxyGuest && !orderRecord) {
        try {
          await base44.entities.SessionGuest.delete(proxyGuest.id);
        } catch (cleanupErr) {
          console.warn('[WaiterOrder] orphan SessionGuest cleanup failed:', cleanupErr);
        }
      }
      // Reset idempotency key on hard failure so next attempt gets fresh key (network resolved differently)
      waiterIdempotencyKeyRef.current = null;
      showToast('Не удалось отправить заказ');
    } finally {
      waiterInFlightRef.current = false;
      setWaiterSubmitting(false);
    }
  }, [partnerId, partnerData, waiterTableId, waiterCart, waiterComment, currentUserId, sortedStages, queryClient, discardWaiterDrawer, trackOwnMutation, showToast]); // S594 v2.1 — added showToast (КП P1 (h) + ССП P2)

  const openSessionByTableId = useMemo(() => {
    const map = {};
    // S489 BUG-SM-S486: Sort ascending by created_at so first-write-wins = oldest session.
    // getOrCreateSession() (S485) returns oldest open session per table (idempotency).
    // Ensures group.sessionId (from orders) === openId → isCurrentOpenSession = true.
    const sorted = [...(openSessions || [])].sort((a, b) => {
      const ta = new Date(a.created_at || a.created_date || 0).getTime();
      const tb = new Date(b.created_at || b.created_date || 0).getTime();
      if (ta !== tb) return ta - tb;
      return (a.id || '').localeCompare(b.id || ''); // stable tiebreak
    });
    sorted.forEach((s) => {
      const tid = getLinkId(s.table);
      if (tid && !map[tid]) map[tid] = s; // first-wins = oldest (sorted asc)
    });
    return map;
  }, [openSessions]);

  const lastUpdatedAt = Math.max(ordersUpdatedAt || 0, requestsUpdatedAt || 0) || null;

  const activeRequests = useMemo(() => {
    if (!allRequests || isKitchen) return [];
    
    const shiftCutoff = shiftStartTime.getTime();
    
    return allRequests.filter((r) => {
      // SHIFT FILTER
      const createdAt = safeParseDate(r.created_date).getTime();
      if (createdAt < shiftCutoff) return false;
      
      // Existing status filter
      return !["done", "cancelled"].includes(r.status);
    });
  }, [allRequests, isKitchen, shiftStartTime]);

  const updateRequestMutation = useMutation({
    mutationFn: (payload) => { const { id, __batch, ...fields } = payload; return base44.entities.ServiceRequest.update(id, fields); },
    onSuccess: (_data, vars) => { if (vars?.__batch) return; queryClient.invalidateQueries({ queryKey: ["serviceRequests"] }); },
    onError: (err) => {
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      }
    },
  });

  // Filter orders by status (using both stage_id and status for hybrid support)
  // P0-1: Uses normalized stageId
  const activeOrders = useMemo(() => {
    if (!orders) return [];
    
    const shiftCutoff = shiftStartTime.getTime();
    
    return orders.filter((o) => {
      // P0-3: For hall orders, require table_session (filter out legacy/orphan orders)
      if (o.order_type === 'hall' && !getLinkId(o.table_session)) return false;

      // SHIFT FILTER: only orders created after shift start
      const createdAt = safeParseDate(o.created_date).getTime();
      if (createdAt < shiftCutoff) return false;

      // Existing status filter (unchanged)
      const stageId = getLinkId(o.stage_id);
      if (stageId && stagesMap[stageId]) {
        const stage = stagesMap[stageId];
        if (stage.internal_code === 'finish') {
          return o.status !== 'closed' && o.status !== 'cancelled';
        }
        return true;
      }
      return ["new", "accepted", "in_progress", "ready"].includes(o.status);
    });
  }, [orders, stagesMap, shiftStartTime]);

  // Kitchen filter: only see accepted, in_progress, ready (NOT new)
  // P0-1: Uses normalized stageId
  const roleFilteredOrders = useMemo(() => {
    if (!isKitchen) return activeOrders;
    return activeOrders.filter((o) => {
      // P0-1: Normalize stage_id
      const stageId = getLinkId(o.stage_id);
      
      // For stage mode: check if it's past the start stage
      if (stageId && stagesMap[stageId]) {
        const stage = stagesMap[stageId];
        return stage.internal_code !== 'start';
      }
      // Fallback: legacy status
      return ["accepted", "in_progress", "ready"].includes(o.status);
    });
  }, [activeOrders, isKitchen, stagesMap]);

  // P0-4.1: Reset guest cache when partnerId changes (prevents stale data across restaurants)
  useEffect(() => {
    loadedGuestIdsRef.current = new Set();
    setGuestsMap({});
  }, [partnerId]);

  // P0-4: Batch load guests with loadedGuestIdsRef to prevent re-fetching
  useEffect(() => {
    // Kitchen doesn't see guest badges — don't load guests
    if (isKitchen) return;
    
    async function loadGuestsBatch() {
      // Protect from undefined (orders may be undefined before loading)
      const list = roleFilteredOrders || [];
      
      // P0-4: Use ref to filter already-attempted IDs (not just guestsMap)
      const guestIds = [...new Set(
        list
          .map(o => getLinkId(o.guest))
          .filter(Boolean)
          .filter(id => !loadedGuestIdsRef.current.has(id)) // P0-4: check ref instead of guestsMap
      )];
      
      if (guestIds.length === 0) return;
      
      // P0-4: Mark as attempted BEFORE loading (prevents parallel duplicate requests)
      guestIds.forEach(id => loadedGuestIdsRef.current.add(id));
      
      try {
        // Load in parallel
        const guestPromises = guestIds.map(id => 
          base44.entities.SessionGuest.get(id).catch(() => null)
        );
        const guests = await Promise.all(guestPromises);
        
        // Single setState
        const newMap = {};
        guests.forEach((guest, idx) => {
          if (guest) newMap[guestIds[idx]] = guest;
        });
        
        if (Object.keys(newMap).length > 0) {
          setGuestsMap(prev => ({ ...prev, ...newMap }));
        }
      } catch (err) {
        console.error("Error loading guests batch:", err);
        // P0-4: On error, we keep IDs in ref to avoid retrying failed IDs repeatedly
      }
    }
    
    loadGuestsBatch();
  }, [roleFilteredOrders, isKitchen]); // P0-4: deps are correct now (loadedGuestIdsRef is ref, doesn't need to be in deps)

  const applyChannels = (list, types) => {
    const s = new Set(types);
    return list.filter((o) => s.has(o.order_type || "hall"));
  };

  const applyAssign = (list, filters, userId) => {
    const s = new Set(filters);
    return list.filter((o) => {
      const mine = isOrderMine(o, userId);
      const free = isOrderFree(o);
      const others = !mine && !free;
      return (mine && s.has("mine")) || (free && s.has("free")) || (others && s.has("others"));
    });
  };

  const channelCounts = useMemo(() => {
    const base = applyAssign(roleFilteredOrders, assignFilters, effectiveUserId);
    const c = { hall: 0, pickup: 0, delivery: 0 };
    base.forEach((o) => {
      const t = o.order_type || "hall";
      if (c[t] !== undefined) c[t]++;
    });
    return c;
  }, [roleFilteredOrders, assignFilters, effectiveUserId]);

  const assignCounts = useMemo(() => {
    const base = applyChannels(roleFilteredOrders, selectedTypes);
    const groups = { mine: new Set(), free: new Set(), others: new Set() };
    const getAssignmentGroupKey = (order) => {
      const type = order.order_type || "hall";
      if (type === "hall") {
        const tableId = getLinkId(order.table);
        if (!tableId) return null;
        const sessionId = getLinkId(order.table_session) || "no-session";
        return `hall:${tableId}:${sessionId}`;
      }
      const orderId = getRecordId(order) || order.id;
      return orderId ? `${type}:${orderId}` : null;
    };

    base.forEach((o) => {
      const key = getAssignmentGroupKey(o);
      if (!key) return;
      if (isOrderMine(o, effectiveUserId)) groups.mine.add(key);
      else if (isOrderFree(o)) groups.free.add(key);
      else groups.others.add(key);
    });
    return {
      mine: groups.mine.size,
      others: groups.others.size,
      free: groups.free.size,
    };
  }, [roleFilteredOrders, selectedTypes, effectiveUserId]);

  // Updated statusRank to support stage mode - P0-1: uses normalized stageId
  const statusRank = (order) => {
    // P0-1: Normalize stage_id
    const stageId = getLinkId(order.stage_id);
    
    // If using stage mode
    if (stageId && stagesMap[stageId]) {
      const stage = stagesMap[stageId];
      // Ready/finish = highest priority (0)
      if (stage.internal_code === 'finish') return 0;
      // Start = second priority (1)
      if (stage.internal_code === 'start') return 1;
      // Middle stages by sort_order (2+)
      return 2 + (stage.sort_order || 0);
    }
    // Fallback: legacy status
    const s = order.status;
    return s === "ready" ? 0 : s === "new" ? 1 : s === "in_progress" ? 2 : s === "accepted" ? 3 : 9;
  };

  const visibleOrders = useMemo(() => {
    let r = applyChannels(roleFilteredOrders, selectedTypes);
    r = applyAssign(r, assignFilters, effectiveUserId);
    
    r.sort((a, b) => {
      if (sortMode === "priority") {
        const ra = statusRank(a), rb = statusRank(b);
        if (ra !== rb) return ra - rb;
        const ta = safeParseDate(a.created_date).getTime();
        const tb = safeParseDate(b.created_date).getTime();
        return ta - tb;
      } else {
        const ta = safeParseDate(a.created_date).getTime();
        const tb = safeParseDate(b.created_date).getTime();
        return sortOrder === "newest" ? tb - ta : ta - tb;
      }
    });
    
    return r;
  }, [roleFilteredOrders, selectedTypes, assignFilters, sortMode, sortOrder, effectiveUserId, stagesMap]);

  // v2.7.0 + Б2.1: Order groups model (hall by table+session, pickup/delivery individual)
  // BUG-SM-015: Split table orders by session_id so closed session stays in
  // «Завершённые» while new session appears as a fresh card in «Активные».
  const orderGroups = useMemo(() => {
    if (isKitchen) return null;

    const groups = [];
    const tableGroups = {}; // key: `${tableId}__${sessionKey}` where sessionKey = sessionId || 'no-session'

    visibleOrders.forEach(o => {
      if (o.order_type === 'hall') {
        const tableId = getLinkId(o.table);
        if (!tableId) return;

        const orderSessionId = getLinkId(o.table_session) || 'no-session';
        const openSessionId = openSessionByTableId[tableId]?.id || null;
        const compositeKey = `${tableId}__${orderSessionId}`;

        if (!tableGroups[compositeKey]) {
          const tableName = tableMap[tableId]?.name || '?';
          tableGroups[compositeKey] = {
            type: 'table',
            id: tableId,                   // tableId — used for favorites, servedOrders query, onCloseTable callback
            sessionId: orderSessionId === 'no-session' ? null : orderSessionId, // NEW: session of this group
            compositeKey,                  // NEW: React key + data-group-id + expand/highlight tracking
            displayName: tableName,
            orders: [],
            openSessionId,                 // ID of open session for this table (may differ from sessionId if closed)
          };
          groups.push(tableGroups[compositeKey]);
        }
        tableGroups[compositeKey].orders.push(o);
      } else {
        // Pickup/Delivery — unique by orderId, logic unchanged.
        groups.push({
          type: o.order_type,
          id: o.id,
          sessionId: null,
          compositeKey: `${o.order_type}__${o.id}`,
          displayName: o.order_type === 'pickup'
            ? `СВ-${o.order_number || o.id.slice(-3)}`
            : `ДОС-${o.order_number || o.id.slice(-3)}`,
          orders: [o],
        });
      }
    });

    // ServiceRequest → attach to current open session card (if any), else `${tableId}__no-session`.
    // Requests from closed sessions are already 'done' (sessionHelpers.js:175-188), so not in activeRequests.
    activeRequests.forEach((req) => {
      const tableId = getLinkId(req.table);
      if (!tableId) return;

      const openSessionId = openSessionByTableId[tableId]?.id || null;
      const targetSessionKey = openSessionId || 'no-session';
      const compositeKey = `${tableId}__${targetSessionKey}`;

      if (!tableGroups[compositeKey]) {
        const tableName = tableMap[tableId]?.name || '?';
        tableGroups[compositeKey] = {
          type: 'table',
          id: tableId,
          sessionId: openSessionId,
          compositeKey,
          displayName: tableName,
          orders: [],
          openSessionId,
        };
        groups.push(tableGroups[compositeKey]);
      }
    });

    return groups;
  }, [visibleOrders, tableMap, isKitchen, activeRequests, openSessionByTableId]);

  const closedOrderGroups = useMemo(() => {
    if (isKitchen || !orders) return [];

    const groups = [];
    const tableGroups = {};
    const shiftCutoff = shiftStartTime.getTime();

    orders.forEach((o) => {
      if (o.status !== 'closed') return;
      if (o.order_type !== 'hall') return;

      const tableId = getLinkId(o.table);
      const sessionId = getLinkId(o.table_session);
      if (!tableId || !sessionId) return;

      const createdAt = safeParseDate(o.created_date).getTime();
      if (createdAt < shiftCutoff) return;

      const compositeKey = `${tableId}__${sessionId}`;
      if (!tableGroups[compositeKey]) {
        tableGroups[compositeKey] = {
          type: 'table',
          id: tableId,
          sessionId,
          compositeKey,
          displayName: tableMap[tableId]?.name || '?',
          orders: [],
          openSessionId: openSessionByTableId[tableId]?.id || null,
        };
        groups.push(tableGroups[compositeKey]);
      }
      tableGroups[compositeKey].orders.push(o);
    });

    return groups;
  }, [orders, tableMap, shiftStartTime, isKitchen, openSessionByTableId]);

  // v2.7.0: Sorted groups by oldest unaccepted order
  const sortedGroups = useMemo(() => {
    if (!orderGroups) return [];
    
    return [...orderGroups].sort((a, b) => {
      const getPriority = (group) => {
        const unaccepted = group.orders.filter(o => getStatusConfig(o).isFirstStage);
        if (unaccepted.length === 0) return Infinity;
        return Math.min(...unaccepted.map(o => safeParseDate(o.created_date).getTime()));
      };
      return getPriority(a) - getPriority(b);
    });
  }, [orderGroups, getStatusConfig]);

  // v2.7.0: Auto-expand effect
  useEffect(() => {
    if (!sortedGroups?.length) return;
    
    setExpandedGroups(prev => {
      const next = new Set(prev);
      sortedGroups.slice(0, 5).forEach(g => next.add(g.id));
      sortedGroups.forEach(g => {
        if (isFavorite(g.type === 'table' ? 'table' : 'order', g.id)) {
          next.add(g.id);
        }
      });
      return next;
    });
  }, [sortedGroups, isFavorite]);

  // v2.7.0: Toggle group expand
  const toggleGroupExpand = useCallback((groupId) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  // v2.7.1: Tab filtering (active vs completed)
  const filteredGroups = useMemo(() => {
    if (!orderGroups) return [];

    const baseGroups = orderGroups.filter(group => {
      if (group.type === 'table') {
        // Б2.1: group belongs to «Активные» ONLY if its sessionId matches the current open session
        const openId = openSessionByTableId[group.id]?.id || null;
        const isCurrentOpenSession = !!openId && group.sessionId === openId;
        if (!isCurrentOpenSession) return activeTab === 'completed';
      }
      const hasActiveOrder = group.orders.some(o => {
        const config = getStatusConfig(o);
        return !config.isFinishStage && o.status !== 'cancelled';
      });
      const hasActiveRequest = group.type === 'table' && activeRequests.some(r => getLinkId(r.table) === group.id);
      const hasServedButNotClosed = group.orders.some(o => {
        const config = getStatusConfig(o);
        return config.isFinishStage && o.status !== 'closed' && o.status !== 'cancelled';
      });
      return activeTab === 'active'
        ? (hasActiveOrder || hasActiveRequest || hasServedButNotClosed)
        : (!hasActiveOrder && !hasActiveRequest && !hasServedButNotClosed);
    });

    if (activeTab !== 'completed') return baseGroups;

    const compositeKeys = new Set(baseGroups.map(group => group.compositeKey));
    const appendedClosedGroups = closedOrderGroups.filter((group) => {
      if (compositeKeys.has(group.compositeKey)) return false;
      compositeKeys.add(group.compositeKey);
      return true;
    });

    return [...baseGroups, ...appendedClosedGroups];
  }, [orderGroups, activeTab, getStatusConfig, activeRequests, openSessionByTableId, closedOrderGroups]);

  // v2.7.1: Tab counts
  const tabCounts = useMemo(() => {
    if (!orderGroups) return { active: 0, completed: 0 };

    let active = 0, completed = 0;
    const completedCompositeKeys = new Set();

    orderGroups.forEach(group => {
      if (group.type === 'table') {
        // Б2.1: group belongs to «Завершённые» if NOT the current open session's group
        const openId = openSessionByTableId[group.id]?.id || null;
        const isCurrentOpenSession = !!openId && group.sessionId === openId;
        if (!isCurrentOpenSession) {
          completed++;
          completedCompositeKeys.add(group.compositeKey);
          return;
        }
      }
      const hasActiveOrder = group.orders.some(o => {
        const config = getStatusConfig(o);
        return !config.isFinishStage && o.status !== 'cancelled';
      });
      const hasActiveRequest = group.type === 'table' && activeRequests.some(r => getLinkId(r.table) === group.id);
      const hasServedButNotClosed = group.orders.some(o => {
        const config = getStatusConfig(o);
        return config.isFinishStage && o.status !== 'closed' && o.status !== 'cancelled';
      });
      if (hasActiveOrder || hasActiveRequest || hasServedButNotClosed) active++; else {
        completed++;
        completedCompositeKeys.add(group.compositeKey);
      }
    });

    closedOrderGroups.forEach((group) => {
      if (completedCompositeKeys.has(group.compositeKey)) return;
      completedCompositeKeys.add(group.compositeKey);
      completed++;
    });

    return { active, completed };
  }, [orderGroups, getStatusConfig, activeRequests, openSessionByTableId, closedOrderGroups]);

  // v2.7.1: Favorites filter
  const finalGroups = useMemo(() => {
    if (!showOnlyFavorites) return filteredGroups;
    
    return filteredGroups.filter(group => {
      if (isFavorite(group.type === 'table' ? 'table' : 'order', group.id)) return true;
      if (group.type !== 'table') return false;
      return activeRequests.some(req =>
        getLinkId(req.table) === group.id && favorites.includes(`request:${req.id}`)
      );
    });
  }, [filteredGroups, showOnlyFavorites, isFavorite, activeRequests, favorites]);

  const finalRequests = useMemo(() => {
    const base = showOnlyFavorites
      ? activeRequests.filter(req => favorites.includes(`request:${req.id}`))
      : activeRequests;
    return base.filter(req => !getLinkId(req.table));
  }, [activeRequests, showOnlyFavorites, favorites]);

  // V2: Sort groups by table status priority (Mine tab sort order spec)
  const v2SortedGroups = useMemo(() => {
    if (!finalGroups.length) return finalGroups;
    return [...finalGroups].sort((a, b) => {
      const statusA = computeTableStatus(a, activeRequests, getStatusConfig);
      const statusB = computeTableStatus(b, activeRequests, getStatusConfig);
      const pa = TABLE_STATUS_SORT_PRIORITY[statusA] ?? 5;
      const pb = TABLE_STATUS_SORT_PRIORITY[statusB] ?? 5;
      if (pa !== pb) return pa - pb;
      // Within same status group: oldest order first
      const ta = Math.min(...a.orders.map(o => safeParseDate(o.created_date).getTime()));
      const tb = Math.min(...b.orders.map(o => safeParseDate(o.created_date).getTime()));
      return ta - tb;
    });
  }, [finalGroups, activeRequests, getStatusConfig]);

  useEffect(() => {
    if (isKitchen || autoExpandedInitialRef.current || v2SortedGroups.length === 0) return;
    autoExpandedInitialRef.current = true;
    setExpandedGroupId((prev) => prev || v2SortedGroups[0].compositeKey);
  }, [isKitchen, v2SortedGroups]);

  // v2.7.0: Removed favoriteOrders/otherOrders (replaced by orderGroups)

  const prevDigestRef = useRef(null);
  const prevStatusMapRef = useRef({});

  const pushNotify = (title, newOrderIds = [], bannerInfo = null) => {
    if (!notifPrefs?.enabled) return;
    setNotifDot(true);

    if (newOrderIds.length > 0) {
      setNotifiedOrderIds((prev) => {
        const next = new Set(prev);
        newOrderIds.forEach((id) => next.add(id));
        return next;
      });
    }

    if (notifPrefs.sound && audioUnlockedRef.current && audioRef.current?.play) {
      try { audioRef.current.play(); } catch { /* ignore */ }
    }
    tryVibrate(notifPrefs.vibrate);
    // V2-09: Show banner instead of toast for richer notification
    if (bannerInfo) {
      bannerIdCounter.current += 1;
      setBannerData({
        id: bannerIdCounter.current,
        text: bannerInfo.text || title,
        groupId: bannerInfo.groupId || null,
        count: bannerInfo.count || 1,
      });
    } else {
      showToast(title);
    }
    if (notifPrefs.system && canUseNotifications() && Notification.permission === "granted") {
      try { new Notification(title); } catch { /* ignore */ }
    }
  };

  // P0-1: Notification effect uses normalized stageId
  useEffect(() => {
    if (!canFetch) return;

    const filterAge = Date.now() - lastFilterChangeRef.current;
    if (filterAge < 1500) {
      const eligibleOrders = applyChannels(applyAssign(roleFilteredOrders, assignFilters, effectiveUserId), selectedTypes);
      const digest = eligibleOrders.map((o) => {
        const stageId = getLinkId(o.stage_id); // P0-1
        return `${o.id}:${o.status}:${stageId || ''}`;
      }).sort().join("|");
      prevDigestRef.current = digest;
      const m = {};
      eligibleOrders.forEach((o) => {
        const stageId = getLinkId(o.stage_id); // P0-1
        m[o.id] = { status: o.status, stage_id: stageId };
      });
      prevStatusMapRef.current = m;
      return;
    }

    const eligibleOrders = applyChannels(applyAssign(roleFilteredOrders, assignFilters, effectiveUserId), selectedTypes);
    const digest = eligibleOrders.map((o) => {
      const stageId = getLinkId(o.stage_id); // P0-1
      return `${o.id}:${o.status}:${stageId || ''}`;
    }).sort().join("|");

    const prev = prevDigestRef.current;
    prevDigestRef.current = digest;

    if (!prev) {
      const m = {};
      eligibleOrders.forEach((o) => {
        const stageId = getLinkId(o.stage_id); // P0-1
        m[o.id] = { status: o.status, stage_id: stageId };
      });
      prevStatusMapRef.current = m;
      return;
    }
    if (prev === digest) return;

    const prevMap = prevStatusMapRef.current || {};
    const currMap = {};
    eligibleOrders.forEach((o) => {
      const stageId = getLinkId(o.stage_id); // P0-1
      currMap[o.id] = { status: o.status, stage_id: stageId };
    });
    prevStatusMapRef.current = currMap;

    const own = ownMutationRef.current;
    const ownRecent = own && Date.now() - own.ts < 6000;

    let becameReady = 0;
    const newOrderIds = [];
    const readyOrderIds = [];

    eligibleOrders.forEach((o) => {
      if (ownRecent && own.orderId === o.id) return;
      const pst = prevMap[o.id];
      if (!pst) {
        newOrderIds.push(o.id);
        return;
      }
      // Check if became ready (either by status or by stage) - P0-1: use normalized ids
      const pstStageId = pst.stage_id; // already normalized in prevMap
      const currStageId = getLinkId(o.stage_id);
      const wasReady = pst.status === 'ready' || (pstStageId && stagesMap[pstStageId]?.internal_code === 'finish');
      const isReady = o.status === 'ready' || (currStageId && stagesMap[currStageId]?.internal_code === 'finish');
      if (!wasReady && isReady) { becameReady++; readyOrderIds.push(o.id); }
    });

    // V2-09: Build banner info with table context
    const buildBannerInfo = (orderIds, eventType) => {
      if (!orderIds.length) return null;
      // Find which table(s) these orders belong to
      const orderMap = {};
      eligibleOrders.forEach(o => { orderMap[o.id] = o; });
      const tableIds = new Set();
      orderIds.forEach(id => {
        const o = orderMap[id];
        if (o) {
          const tId = getLinkId(o.table);
          if (tId) tableIds.add(tId);
        }
      });
      const tableNames = [...tableIds].map(tId => {
        const t = tableMap[tId];
        return t?.name ? `${t.name}` : null;
      }).filter(Boolean);

      // Single table: "Стол 5: Новый заказ"
      if (tableNames.length === 1 && orderIds.length === 1) {
        const label = eventType === 'ready' ? 'Заказ готов' : 'Новый заказ';
        return {
          text: `${tableNames[0]}: ${label}`,
          groupId: [...tableIds][0],
          count: 1,
        };
      }
      // Multiple: "3 новых заказа" or "2 заказа готовы"
      const count = orderIds.length;
      if (eventType === 'ready') {
        const word = count === 1 ? 'заказ готов' : count < 5 ? 'заказа готовы' : 'заказов готовы';
        return { text: `${count} ${word}`, groupId: tableIds.size === 1 ? [...tableIds][0] : null, count };
      }
      const word = count === 1 ? 'новый заказ' : count < 5 ? 'новых заказа' : 'новых заказов';
      return { text: `${count} ${word}`, groupId: tableIds.size === 1 ? [...tableIds][0] : null, count };
    };

    if (becameReady > 0) {
      const banner = buildBannerInfo(readyOrderIds, 'ready');
      pushNotify(`Готово: +${becameReady}`, [], banner);
      return;
    }
    if (newOrderIds.length > 0) {
      const banner = buildBannerInfo(newOrderIds, 'new');
      pushNotify(`Новые: +${newOrderIds.length}`, newOrderIds, banner);
      // v3.6.0: Force refetch to ensure detail view gets fresh data immediately
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    }
  }, [roleFilteredOrders, assignFilters, selectedTypes, canFetch, notifPrefs, effectiveUserId, stagesMap, tableMap, queryClient]);

  const toggleChannel = (type) => {
    const on = selectedTypes.includes(type);
    if (on && selectedTypes.length === 1) {
      showToast("Минимум 1 канал");
      return;
    }
    if (!on && (channelCounts[type] || 0) === 0) {
      showToast("Пока 0 заказов");
    }
    lastFilterChangeRef.current = Date.now();
    setSelectedTypes((p) => (p.includes(type) ? p.filter((t) => t !== type) : [...p, type]));
  };

  const toggleAssign = (key) => {
    const on = assignFilters.includes(key);
    if (on && assignFilters.length === 1) {
      showToast("Минимум 1 фильтр");
      return;
    }
    if (!on && (assignCounts[key] || 0) === 0) {
      showToast("Пока 0 заказов");
    }
    lastFilterChangeRef.current = Date.now();
    setAssignFilters((p) => (p.includes(key) ? p.filter((x) => x !== key) : [...p, key]));
  };

  // v4.0.0: Toggle expand/collapse — max 1 card expanded
  const handleToggleExpand = useCallback((groupId) => {
    setExpandedGroupId(prev => prev === groupId ? null : groupId);
  }, []);

  // V2-09: Sprint D — Highlight state for banner-navigate
  const [highlightGroupId, setHighlightGroupId] = useState(null);
  const highlightTimerRef = useRef(null);

  // v4.0.0: Banner tap → expand card + scroll to it + highlight briefly
  const handleBannerNavigate = useCallback((maybeTableIdOrCompositeKey) => {
    if (!maybeTableIdOrCompositeKey) return;

    // Б2.1: if tableId passed (current flow: banner.groupId = tableId from buildBannerInfo) —
    // resolve to compositeKey of current open session for that table.
    // Defensive: also works if caller already passes compositeKey (contains '__').
    let targetKey = String(maybeTableIdOrCompositeKey);
    if (!targetKey.includes('__')) {
      const openId = openSessionByTableId[targetKey]?.id || null;
      targetKey = openId
        ? `${targetKey}__${openId}`
        : `${targetKey}__no-session`;
    }

    setExpandedGroupId(targetKey);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.querySelector(`[data-group-id="${CSS.escape(targetKey)}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setHighlightGroupId(targetKey);
          if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
          highlightTimerRef.current = setTimeout(() => setHighlightGroupId(null), 1500);
        }
      });
    });
  }, [openSessionByTableId]);

  // Cleanup highlight timer
  useEffect(() => () => {
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
  }, []);

  // V2-09: Banner dismiss handler
  const handleBannerDismiss = useCallback(() => {
    setBannerData(null);
  }, []);

  const handleRefresh = () => {
    setManualRefreshTs(Date.now());
    refetchOrders();
    if (!isKitchen) refetchRequests();
    refetchOpenSessions();
  };

  // D1-007, D1-008, D1-009: Close table handler
  // v3.6.0: Shows confirmation dialog instead of browser confirm()
  const handleCloseTable = (tableSessionField, tableName, tableId) => {
    const sessionId = getLinkId(tableSessionField);
    if (!sessionId) return;
    setCloseTableConfirm({ sessionId, tableId, tableName: tableName || 'стол' });
  };

  // v3.6.0: Confirmation dialog — executes close after user confirms
  const confirmCloseTable = async () => {
    if (!closeTableConfirm) return;
    const { sessionId, tableId } = closeTableConfirm;
    setCloseTableConfirm(null);
    try {
      await closeSession(sessionId, tableId);
      showToast("Стол закрыт");
      setExpandedGroupId(null); // Collapse expanded card — table no longer active
      refetchOrders();
      if (!isKitchen) refetchRequests();
      queryClient.invalidateQueries({ queryKey: ["openSessions"] });
    } catch (err) {
      // S395 #484 L-1 hotfix — rate-limit guard prevents silent retry storm on 429
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
        return;
      }
      showToast("Ошибка при закрытии");
    }
  };

  // v2.7.1: Close all orders handler (move all to finish stage)
  const handleCloseAllOrders = useCallback(async (orders) => {
    if (!orders?.length) return;
    
    const finishStage = sortedStages.find(s => s.internal_code === 'finish');
    if (!finishStage) {
      showToast('Нет этапа "Завершён"');
      return;
    }
    
    try {
      await runBatchSequential(orders, (o) =>
        base44.entities.Order.update(o.id, { stage_id: finishStage.id })
      );
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      showToast('Стол закрыт');
    } catch (err) {
      if (isRateLimitError(err)) {
        queryClient.cancelQueries();
        setRateLimitHit(true);
      }
    }
  }, [sortedStages, queryClient]);

  const requestNotifPermission = async () => {
    if (!canUseNotifications()) { showToast("Не поддерживается"); return; }
    try {
      const r = await Notification.requestPermission();
      showToast(r === "granted" ? "Разрешено" : "Не разрешено");
    } catch { showToast("Ошибка"); }
  };

  if (gateView) return gateView;

  const hasErrors = (ordersError || requestsError) && !rateLimitHit;
  const hasFavorites = favorites.length > 0;
  const notifEnabled = !!notifPrefs?.enabled;
  const notifPermission = canUseNotifications() ? Notification.permission : "unsupported";

  const channelLabels = selectedTypes.map((t) => TYPE_THEME[t]?.label || t).join(", ");
  const assignLabels = assignFilters.map((f) => (f === "mine" ? "Мои" : f === "others" ? "Чужие" : "Свободные")).join(", ");

  const manualAge = manualRefreshTs ? Math.floor((Date.now() - manualRefreshTs) / 1000) : 9999;
  let refreshLabelText;
  let refreshLabelColor;
  if (manualAge <= 2) {
    refreshLabelText = "Готово ✓";
    refreshLabelColor = "text-green-600";
  } else if (liveSubscriptionsReady) {
    refreshLabelText = pollingInterval === 0 ? "Онлайн · Вручную" : "Онлайн";
    refreshLabelColor = "text-emerald-600";
  } else if (pollingInterval === 0) {
    refreshLabelText = "Вручную";
    refreshLabelColor = "text-slate-400";
  } else {
    refreshLabelText = `Резерв ${pollingInterval / 1000}с`;
    refreshLabelColor = "text-amber-600";
  }

  const CABINET_USER_ROLES = ['partner_owner', 'partner_manager', 'director', 'managing_director'];
  const canAccessCabinet = isTokenMode
    ? (CABINET_ACCESS_ROLES.includes(effectiveRole) && link?.invited_user)
    : CABINET_USER_ROLES.includes(currentUser?.user_role);

  // D1-007: Determine who can close tables (NOT kitchen)
  const canCloseTable = !isKitchen && 
    ['partner_manager', 'partner_staff', 'director', 'managing_director', 'partner_owner']
      .includes(effectiveRole);
  const canMarkPaid = canCloseTable;

  const handleMarkTablePaid = async ({ groupKey, orderIds }) => {
    const ids = Array.from(new Set((orderIds || []).filter(Boolean)));
    if (ids.length === 0) {
      showToast("Все заказы уже оплачены");
      return;
    }

    setMarkingPaidGroupId(groupKey || "__paid__");
    try {
      const result = await markOrdersPaid(ids);
      (result?.updated || []).forEach((id) => trackOwnMutation(id, "updated"));
      queryClient.invalidateQueries({ queryKey: ["orders", partnerId] });

      if ((result?.failed || []).length > 0) {
        showToast("Не все заказы отмечены, повторите");
        return;
      }

      showToast("Оплачено");
    } catch (err) {
      console.error("[SOM] mark paid failed:", err);
      showToast("Не удалось отметить оплату");
    } finally {
      setMarkingPaidGroupId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-24 font-sans">
      <div className="bg-white border-b sticky top-0 z-20 shadow-sm">
        <div className="max-w-md mx-auto">
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <div>
              <h1 className="font-bold text-lg text-slate-900 leading-tight">Заказы</h1>
              <div className="text-[11px] text-slate-500">Активные: {visibleOrders.length}</div>
            </div>
            <div className="flex items-center gap-1.5">
              {canAccessCabinet && (
                <button
                  type="button"
                  onClick={() => window.location.href = '/partnerhome'}
                  className="w-9 h-9 rounded-lg border border-indigo-200 bg-indigo-50 flex items-center justify-center active:scale-95"
                  aria-label="Перейти в кабинет"
                >
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center active:scale-95"
                aria-label="Профиль"
              >
                <User className="w-5 h-5 text-slate-600" />
              </button>
              <button
                type="button"
                onClick={() => { setNotifOpen((v) => !v); setNotifDot(false); }}
                className="relative w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center active:scale-95"
                aria-label="Настройки уведомлений"
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {notifEnabled && notifDot && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center active:scale-95"
                aria-label="Настройки"
              >
                <Settings className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>

          <div className="px-4 pb-3 flex items-start justify-between gap-2">
            <div className="flex gap-2 flex-1 min-w-0">
              <IconToggle label="Мои" count={assignCounts.mine} selected={assignFilters.includes("mine")} onClick={() => toggleAssign("mine")} countAsIcon />
              <IconToggle label="Чужие" count={assignCounts.others} selected={assignFilters.includes("others")} onClick={() => toggleAssign("others")} countAsIcon />
              <IconToggle label="Свободные" count={assignCounts.free} selected={assignFilters.includes("free")} onClick={() => toggleAssign("free")} countAsIcon />
            </div>
            <div className="flex items-start gap-2 pl-2 ml-1 border-l border-slate-200">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center active:scale-95"
                  aria-label="Обновить"
                >
                  {loadingOrders ? <Loader2 className="w-5 h-5 animate-spin text-slate-400" /> : <RefreshCcw className="w-5 h-5 text-slate-600" />}
                </button>
                <span className={`text-[9px] italic mt-1 text-center inline-flex items-center justify-center gap-1 ${refreshLabelColor}`}>
                  {liveSubscriptionsReady && manualAge > 2 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                  )}
                  {refreshLabelText}
                </span>
              </div>
              {sortMode === "time" && (
                <div className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={toggleSortOrder}
                    className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center active:scale-95"
                    aria-label="Сортировка"
                  >
                    {sortOrder === "newest" ? <ArrowDown className="w-5 h-5 text-slate-600" /> : <ArrowUp className="w-5 h-5 text-slate-600" />}
                  </button>
                  <span className="text-[10px] text-slate-400 mt-1 min-w-[56px] text-center">
                    {sortOrder === "newest" ? "Новые" : "Старые"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {hasErrors && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-3 flex items-center justify-between gap-2">
              <span className="text-sm text-red-700">Ошибка загрузки</span>
              <Button variant="outline" size="sm" onClick={handleRefresh} className="border-red-300 text-red-600">Повторить</Button>
            </CardContent>
          </Card>
        )}

        {!isKitchen && (
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'active'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Активные ({tabCounts.active})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'completed'
                  ? 'bg-slate-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Завершённые ({tabCounts.completed})
            </button>
            <button
              onClick={() => setShowOnlyFavorites(v => !v)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                showOnlyFavorites
                  ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              aria-label="Только избранные"
            >
              <Star className={`w-4 h-4 ${showOnlyFavorites ? 'fill-yellow-400' : ''}`} />
            </button>
          </div>
        )}

        {!isKitchen && finalRequests.length > 0 && (
          <div>
            {finalRequests.map((req) => {
              // P0-1: Normalize table for RequestCard
              const reqTableId = getLinkId(req.table);
              return (
                <RequestCard
                  key={req.id}
                  request={req}
                  tableData={reqTableId ? tableMap[reqTableId] : null}
                  isPending={updateRequestMutation.isPending}
                  onAction={() => updateRequestMutation.mutate({ id: req.id, status: req.status === "new" ? "in_progress" : "done" })}
                  isFavorite={favorites.includes(`request:${req.id}`)}
                  onToggleFavorite={toggleFavorite}
                />
              );
            })}
          </div>
        )}

        {(isKitchen ? visibleOrders.length === 0 : (v2SortedGroups.length === 0 && finalRequests.length === 0)) && !hasErrors ? (
          <div className="text-center py-10 text-slate-400">
            <div className="mb-2">
              {isKitchen 
                ? "Нет заказов для кухни" 
                : showOnlyFavorites 
                  ? "Нет избранных" 
                  : activeTab === 'active' 
                    ? "Нет активных заказов" 
                    : "Нет завершённых заказов"}
            </div>
            {isKitchen && <div className="text-xs mb-4">Фильтры: {channelLabels} · {assignLabels}</div>}
            <Button variant="outline" size="sm" onClick={handleRefresh}>Обновить</Button>
          </div>
        ) : (
          <React.Fragment>
            {(isKitchen ? visibleOrders.length > 0 : v2SortedGroups.length > 0) && (
              <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <UtensilsCrossed className="w-3 h-3" /> ЗАКАЗЫ
              </h2>
            )}
            
            {/* v2.7.0: Kitchen sees flat list, non-kitchen sees grouped cards */}
            {isKitchen ? (
              visibleOrders.map((o) => {
                const tableId = getLinkId(o.table);
                return (
                  <OrderCard 
                    key={o.id} 
                    order={o} 
                    tableData={tableId ? tableMap[tableId] : null}
                    isFavorite={false}
                    onToggleFavorite={() => {}}
                    disableServe={isKitchen} 
                    onMutate={trackOwnMutation}
                    effectiveUserId={effectiveUserId}
                    isNotified={notifiedOrderIds.has(o.id)}
                    onClearNotified={clearNotified}
                    getStatusConfig={getStatusConfig}
                    isKitchen={isKitchen}
                    guestsMap={guestsMap}
                    onCloseTable={null}
                    onMarkTablePaid={null}
                  />
                );
              })
            ) : (
              v2SortedGroups.map(group => (
                <OrderGroupCard
                  key={group.compositeKey}
                  group={group}
                  isExpanded={expandedGroupId === group.compositeKey}
                  onToggleExpand={() => handleToggleExpand(group.compositeKey)}
                  isHighlighted={highlightGroupId === group.compositeKey}
                  isFavorite={isFavorite(group.type === 'table' ? 'table' : 'order', group.id)}
                  onToggleFavorite={toggleFavorite}
                  getStatusConfig={getStatusConfig}
                  guestsMap={guestsMap}
                  effectiveUserId={effectiveUserId}
                  onMutate={trackOwnMutation}
                  onCloseTable={canCloseTable ? handleCloseTable : null}
                  onMarkTablePaid={canMarkPaid ? handleMarkTablePaid : null}
                  isMarkingPaid={markingPaidGroupId === group.compositeKey}
                  overdueMinutes={partnerData?.order_overdue_minutes}
                  notifiedOrderIds={notifiedOrderIds}
                  onClearNotified={clearNotified}
                  tableMap={tableMap}
                  onCloseAllOrders={handleCloseAllOrders}
                  activeRequests={activeRequests}
                  onCloseRequest={(reqId, newStatus, extraFields) => updateRequestMutation.mutate({ id: reqId, status: newStatus, ...extraFields })}
                  onBatchCloseRequestAsync={(reqId, newStatus, extraFields) => updateRequestMutation.mutateAsync({ id: reqId, status: newStatus, ...extraFields, __batch: true })}
                  orderStages={sortedStages}
                  setUndoToast={setUndoToast}
                  undoToast={undoToast}
                  staffName={staffName}
                  isRequestPending={updateRequestMutation.isPending}
                  onAddDishToTable={
                    canUseWaiterOrder && canFetch && !rateLimitHit
                      ? openWaiterDishDrawerForTable
                      : null
                  }
                />
              ))
            )}

          </React.Fragment>
        )}
      </div>

      {/* Modals */}
      <MyTablesModal
        open={myTablesOpen}
        onClose={() => setMyTablesOpen(false)}
        tables={tables || []}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
        onClearAll={clearAllFavorites}
        getLinkId={getLinkId}
      />
      
      <ProfileSheet
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        staffName={staffName}
        staffRole={effectiveRole}
        partnerName={partnerName}
        isKitchen={isKitchen}
        favoritesCount={favorites.length}
        onOpenMyTables={() => setMyTablesOpen(true)}
        onLogout={handleLogout}
        roleLabels={ROLE_LABELS}
      />
      
      <SettingsPanel 
        open={settingsOpen} 
        onClose={() => setSettingsOpen(false)} 
        pollingInterval={pollingInterval} 
        onChangePollingInterval={handleChangePollingInterval}
        sortMode={sortMode}
        onChangeSortMode={handleChangeSortMode}
        selectedTypes={selectedTypes}
        onToggleChannel={toggleChannel}
        channelCounts={channelCounts}
        pollingOptions={POLLING_OPTIONS}
      />

      <NotificationSheet
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifEnabled={notifEnabled}
        notifPrefs={notifPrefs}
        updateNotifPrefs={updateNotifPrefs}
        notifPermission={notifPermission}
        requestNotifPermission={requestNotifPermission}
      />

      {/* v3.6.0: Close table confirmation dialog */}
      <CloseTableConfirmDialog
        confirm={closeTableConfirm}
        onCancel={() => setCloseTableConfirm(null)}
        onConfirm={confirmCloseTable}
      />

      {/* NS-675 Б6.2 — Waiter Order FAB (S688 #807 — token-link access-id gate) */}
      {canUseWaiterOrder && canFetch && !rateLimitHit && (
        <button
          type="button"
          data-testid="som-fab-add-order"
          onClick={() => setWaiterDrawerOpen(true)}
          className="fixed bottom-6 left-6 z-40 h-12 px-4 rounded-full bg-amber-600 text-white text-base font-semibold flex items-center justify-center shadow-lg active:scale-95"
          style={{ boxShadow: '0 4px 16px rgba(217,119,6,0.5)' }}
          aria-label="Открыть стол"
        >
          + Стол
        </button>
      )}

      {/* NS-675 Б6.2 — Waiter Menu Picker drawer (S594 v2) */}
      {waiterDrawerOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={waiterSubmitting ? undefined : requestWaiterDrawerDismiss}
            disabled={waiterSubmitting}
            aria-label="Закрыть"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[88vh] bg-white rounded-t-2xl shadow-xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2">
                {waiterStep > 1 && (
                  <button type="button" onClick={() => setWaiterStep((s) => Math.max(1, s - 1))}
                    disabled={waiterSubmitting}
                    className="p-1 -m-1 text-slate-500 hover:text-slate-700 disabled:opacity-50" aria-label="Назад">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <span className="font-bold text-slate-900">
                  {waiterStep === 1
                    ? 'Выберите стол'
                    : waiterStep === 2
                      ? 'Выберите блюдо'
                      : 'Проверка и отправка'}
                </span>
              </div>
              <button type="button" onClick={requestWaiterDrawerDismiss}
                disabled={waiterSubmitting}
                className="p-2 -m-2 text-slate-400 hover:text-slate-600 disabled:opacity-30" aria-label="Закрыть">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {/* Step 1: Table picker */}
              {waiterStep === 1 && (
                <>
                  {(tables || []).length === 0 ? (
                    <div className="text-center text-sm text-slate-500 py-8">Нет столов в системе</div>
                  ) : (
                    (tables || [])
                      .slice()
                      .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
                      .map((tbl) => (
                        <button
                          key={tbl.id}
                          type="button"
                          onClick={() => { setWaiterTableId(tbl.id); setWaiterStep(2); }}
                          className="w-full text-left p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.99]"
                        >
                          <div className="font-medium text-slate-900">{tbl.name || 'Без имени'}</div>
                          {tbl.zone_name && <div className="text-xs text-slate-500 mt-0.5">{tbl.zone_name}</div>}
                        </button>
                      ))
                  )}
                </>
              )}

              {/* Step 2: Dishes picker (S594 v2 — uncategorized fallback + symmetric category match) */}
              {waiterStep === 2 && (
                <>
                  {waiterDishesLoading && <div className="text-center text-sm text-slate-500 py-4">Загрузка меню…</div>}
                  {!waiterDishesLoading && (waiterMenuProjection.dishes || []).length === 0 && (
                    <div className="text-center text-sm text-slate-500 py-8">Нет блюд в меню</div>
                  )}
                  {!waiterDishesLoading && (waiterMenuProjection.dishes || []).length > 0 && (() => {
                    const visibleCategories = filteredWaiterMenuProjection.categories || [];
                    const uncategorizedDishes = filteredWaiterMenuProjection.uncategorizedDishes || [];
                    const filteredDishCount = (filteredWaiterMenuProjection.dishes || []).length;
                    const searchActive = waiterDishSearch.trim().length > 0;
                    const renderDishCard = (d) => {
                      const inCart = waiterCart.find((c) => c.dishId === d.id);
                      const qty = inCart?.quantity || 0;
                      return (
                        <div key={d.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white">
                          <div className="flex-1 min-w-0 pr-3">
                            <div className="text-sm font-medium text-slate-900 truncate">{d.name}</div>
                            <div className="text-xs text-slate-500">{Number(d.price).toFixed(0)}</div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button type="button" disabled={qty === 0}
                              onClick={() => setWaiterCart((cur) => cur.map((c) => c.dishId === d.id ? { ...c, quantity: c.quantity - 1 } : c).filter((c) => c.quantity > 0))}
                              className="w-8 h-8 rounded border border-slate-200 bg-white text-slate-700 disabled:opacity-30 active:scale-95">−</button>
                            <span className="min-w-[24px] text-center text-sm font-semibold text-slate-900">{qty}</span>
                            <button type="button"
                              onClick={() => setWaiterCart((cur) => {
                                const ex = cur.find((c) => c.dishId === d.id);
                                if (ex) return cur.map((c) => c.dishId === d.id ? { ...c, quantity: c.quantity + 1 } : c);
                                return [...cur, { dishId: d.id, name: d.name, price: d.price, quantity: 1 }];
                              })}
                              className="w-8 h-8 rounded border border-indigo-200 bg-indigo-50 text-indigo-700 active:scale-95">+</button>
                          </div>
                        </div>
                      );
                    };
                    return (
                      <>
                        <div className="sticky top-0 z-10 bg-white pb-2">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                            <input
                              ref={waiterDishSearchInputRef}
                              type="search"
                              value={waiterDishSearch}
                              onChange={(e) => setWaiterDishSearch(e.target.value)}
                              placeholder="Поиск блюда"
                              className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                            />
                            {searchActive && (
                              <button
                                type="button"
                                onClick={() => setWaiterDishSearch('')}
                                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:text-slate-600 active:scale-95"
                                aria-label="Очистить поиск"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        {searchActive && filteredDishCount === 0 && (
                          <div className="text-center text-sm text-slate-500 py-8">
                            <div>Ничего не найдено по «{waiterDishSearch.trim()}»</div>
                            <div className="mt-1 text-xs text-slate-400">Проверьте написание или очистите поиск</div>
                          </div>
                        )}
                        {visibleCategories.map((cat) => {
                          const catId = getLinkId(cat.id ?? cat._id ?? cat);
                          const dishesInCat = filteredWaiterMenuProjection.dishesByCategory.get(catId) || [];
                          if (dishesInCat.length === 0) return null;
                          return (
                            <div key={catId || cat.id} className="space-y-1.5">
                              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1 mt-2">{cat.name}</div>
                              {dishesInCat.map(renderDishCard)}
                            </div>
                          );
                        })}
                        {uncategorizedDishes.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1 mt-2">Без категории</div>
                            {uncategorizedDishes.map(renderDishCard)}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </>
              )}

              {/* Step 3 review body */}
              {waiterStep === 3 && (
                <div className="space-y-3">
                  <div className="text-sm text-slate-600">
                    Стол: <span className="font-medium text-slate-900">{(tables || []).find((t) => t.id === waiterTableId)?.name || waiterTableId}</span>
                  </div>
                  <div className="space-y-1.5">
                    {waiterCart.map((it) => (
                      <div key={it.dishId} className="flex items-center justify-between p-2 rounded border border-slate-200 bg-slate-50 text-sm">
                        <span className="truncate pr-2">{it.name} × {it.quantity}</span>
                        <span className="font-medium text-slate-900 shrink-0">{((Number(it.price) || 0) * (Number(it.quantity) || 0)).toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between text-sm font-semibold border-t border-slate-200 pt-2">
                    <span>Итого</span>
                    <span>{waiterCart.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0), 0).toFixed(0)}</span>
                  </div>
                  <textarea
                    value={waiterComment}
                    onChange={(e) => setWaiterComment(e.target.value)}
                    placeholder="Комментарий (необязательно)"
                    rows={3}
                    className="w-full p-2 border border-slate-200 rounded-lg text-sm resize-none"
                  />
                </div>
              )}
            </div>

            {/* Footer placeholder marker — Fix 6 replaces this marker with the footer block */}
            {/* Footer CTA */}
            <div className="border-t border-slate-200 p-3 shrink-0 flex gap-2">
              {waiterStep === 1 && (
                <button type="button" onClick={requestWaiterDrawerDismiss}
                  className="flex-1 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 active:scale-[0.98]">
                  Отмена
                </button>
              )}
              {waiterStep === 2 && (
                <>
                  <button type="button" onClick={() => setWaiterStep(1)}
                    className="flex-1 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 active:scale-[0.98]">
                    Назад
                  </button>
                  <button type="button" disabled={waiterCart.length === 0} onClick={() => { waiterDishSearchInputRef.current?.blur(); setWaiterStep(3); }}
                    className="flex-1 min-h-[44px] rounded-lg bg-indigo-600 text-white text-sm font-semibold active:scale-[0.98] disabled:opacity-40">
                    Далее ({waiterCart.length})
                  </button>
                </>
              )}
              {waiterStep === 3 && (
                <>
                  <button type="button" onClick={() => setWaiterStep(2)} disabled={waiterSubmitting}
                    className="flex-1 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 active:scale-[0.98] disabled:opacity-50">
                    Назад
                  </button>
                  <button type="button" onClick={handleSubmitWaiterOrder} disabled={waiterSubmitting || waiterCart.length === 0}
                    className="flex-1 min-h-[44px] rounded-lg bg-indigo-600 text-white text-sm font-semibold active:scale-[0.98] disabled:opacity-50">
                    {waiterSubmitting ? 'Отправка…' : 'Отправить'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {waiterDiscardConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              Отменить заказ?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Корзина ({waiterCartDishCount} блюд) будет очищена.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setWaiterDiscardConfirmOpen(false)}
                className="flex-1 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 active:scale-[0.98]"
              >
                Нет, оставить
              </button>
              <button
                type="button"
                onClick={discardWaiterDrawer}
                className="flex-1 min-h-[44px] rounded-lg bg-red-600 text-white text-sm font-semibold active:scale-[0.98]"
              >
                Да, очистить
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed left-0 right-0 bottom-6 z-50 flex justify-center px-4 pointer-events-none">
          <div className="bg-slate-900 text-white text-sm px-4 py-2 rounded-full shadow-lg">{toastMsg}</div>
        </div>
      )}
      {/* V2-09: Sprint D — Banner notification overlay */}
      <BannerNotification
        banner={bannerData}
        onDismiss={handleBannerDismiss}
        onNavigate={handleBannerNavigate}
      />
    </div>
  );
}
