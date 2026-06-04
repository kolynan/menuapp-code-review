import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Clock,
  Loader2,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Utensils,
  X,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getGuestDisplayName } from "@/components/sessionHelpers";

const TYPE_THEME = {
  hall: {
    label: "\u0417\u0430\u043B",
    icon: Utensils,
    stripeClass: "bg-indigo-500",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  pickup: {
    label: "\u0421\u0430\u043C\u043E\u0432\u044B\u0432\u043E\u0437",
    icon: ShoppingBag,
    stripeClass: "bg-fuchsia-500",
    badgeClass: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  },
  delivery: {
    label: "\u0414\u043E\u0441\u0442\u0430\u0432\u043A\u0430",
    icon: Truck,
    stripeClass: "bg-teal-500",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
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

function getLinkId(field) {
  if (field == null) return null;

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

function getAssigneeId(order) {
  return getLinkId(order.assignee);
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

function formatRelativeTime(dateStr) {
  const date = safeParseDate(dateStr);
  return formatDistanceToNow(date, { addSuffix: true, locale: ru });
}

export default function OrderCard({
  order,
  tableData,
  isFavorite,
  onToggleFavorite,
  disableServe,
  onMutate,
  effectiveUserId,
  isNotified,
  onClearNotified,
  getStatusConfig,
  isKitchen,
  guestsMap,
  onCloseTable,
}) {
  const queryClient = useQueryClient();
  const [itemsOpen, setItemsOpen] = useState(false);
  const tableId = getLinkId(order.table);
  const tableSessionId = getLinkId(order.table_session);
  const guestId = getLinkId(order.guest);
  const { data: items } = useQuery({
    queryKey: ["orderItems", order.id],
    queryFn: () => base44.entities.OrderItem.filter({ order: order.id }),
    staleTime: 30000,
    retry: shouldRetry,
    enabled: itemsOpen,
  });
  const statusConfig = getStatusConfig(order);
  const updateStatusMutation = useMutation({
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
    },
  });

  const handleAction = (event) => {
    event.stopPropagation();
    const payload = {};
    if (statusConfig.nextStageId) {
      payload.stage_id = statusConfig.nextStageId;
      if (statusConfig.derivedNextStatus)
        payload.status = statusConfig.derivedNextStatus;
    } else if (statusConfig.nextStatus) {
      payload.status = statusConfig.nextStatus;
    } else if (statusConfig.isFinishStage) {
      payload.status = "served";
    } else {
      return;
    }
    if (
      (order.status === "new" || statusConfig.isFirstStage) &&
      effectiveUserId &&
      !getAssigneeId(order)
    ) {
      payload.assignee = effectiveUserId;
      payload.assigned_at = new Date().toISOString();
    }
    if (onClearNotified) onClearNotified(order.id);
    updateStatusMutation.mutate({ id: order.id, payload });
  };

  const typeConfig = TYPE_THEME[order.order_type] || TYPE_THEME.hall;
  const TypeIcon = typeConfig.icon;
  const badgeStyle = statusConfig.color
    ? {
        backgroundColor: `${statusConfig.color}20`,
        borderColor: statusConfig.color,
        color: statusConfig.color,
      }
    : undefined;
  const guest = guestId && guestsMap ? guestsMap[guestId] : null;
  const mainText =
    order.order_type === "hall"
      ? tableId && tableData
        ? `\u0421\u0442\u043E\u043B ${tableData.name}`
        : "\u0421\u0442\u043E\u043B \u043D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D"
      : order.order_type === "pickup"
        ? "\u0421\u0430\u043C\u043E\u0432\u044B\u0432\u043E\u0437"
        : "\u0414\u043E\u0441\u0442\u0430\u0432\u043A\u0430";
  const secondaryText =
    order.order_type === "hall"
      ? tableData?.zone_name
      : order.order_type === "pickup"
        ? [order.client_name, order.client_phone].filter(Boolean).join(", ")
        : order.delivery_address;
  const showActionButton =
    !!(statusConfig.nextStageId || statusConfig.nextStatus) ||
    !!(statusConfig.actionLabel && !statusConfig.isFinishStage);
  const isServeStep =
    statusConfig.nextStatus === "served" || statusConfig.isFinishStage;
  const actionDisabled =
    updateStatusMutation.isPending || (disableServe && isServeStep);
  const ctaClass =
    order.status === "ready" || statusConfig.isFinishStage
      ? "bg-green-600 hover:bg-green-700 ring-2 ring-green-400 ring-offset-1"
      : order.status === "new" || statusConfig.isFirstStage
        ? "bg-blue-600 hover:bg-blue-700"
        : "bg-indigo-600 hover:bg-indigo-700";

  return (
    <Card
      className="mb-3 overflow-hidden relative bg-white border-slate-200 border-l-0 rounded-l-md cursor-pointer"
      onClick={() => setItemsOpen((prev) => !prev)}
    >
      <div
        className={`absolute left-0 top-0 bottom-0 w-1.5 ${typeConfig.stripeClass}`}
      />
      <CardContent className="p-3 pl-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0 mr-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-base text-slate-900">
                {mainText}
              </span>
              {!isKitchen && order.order_number && (
                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                  {order.order_number}
                </span>
              )}
              <Badge
                variant="outline"
                className={`text-[9px] px-1 py-0 h-4 gap-0.5 ${typeConfig.badgeClass}`}
              >
                <TypeIcon className="w-3 h-3" />
                {typeConfig.label}
              </Badge>
              {order.order_type === "hall" && tableId && (
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleFavorite("table", tableId);
                  }}
                  className="p-1.5 -m-1 active:scale-90"
                  aria-label={
                    isFavorite
                      ? "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E"
                      : "\u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435"
                  }
                >
                  <Star
                    className={`w-4 h-4 ${
                      isFavorite
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              )}
            </div>
            {!isKitchen && guest && (
              <span className="inline-block mt-1 text-sm bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                {getGuestDisplayName(guest)}
              </span>
            )}
            {secondaryText && (
              <div className="text-xs text-slate-500 truncate mt-0.5">
                {secondaryText}
              </div>
            )}
          </div>
          <div className="text-[10px] text-slate-400 whitespace-nowrap flex items-center gap-1 bg-white/60 px-1.5 py-0.5 rounded border border-slate-100">
            {isNotified && (
              <Sparkles className="w-3 h-3 text-orange-500 animate-pulse" />
            )}
            <Clock className="w-3 h-3" />
            {formatRelativeTime(order.created_date)}
          </div>
        </div>
        <div className="mb-3 space-y-1">
          {itemsOpen ? (
            items ? (
              items.slice(0, 5).map((item, idx) => (
                <div key={item.id || idx} className="text-sm text-slate-800">
                  <span className="font-semibold mr-1">
                    {item.quantity}
                    {"\u00D7"}
                  </span>
                  {item.dish_name}
                </div>
              ))
            ) : (
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                {"\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430"}
              </div>
            )
          ) : (
            <div className="text-xs text-slate-400">
              {
                "\u041D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u0437\u0438\u0446\u0438\u0438"
              }
            </div>
          )}
        </div>
        {order.comment && (
          <div className="mb-3 text-xs bg-yellow-50 text-yellow-800 p-2 rounded border border-yellow-100">
            <span className="font-semibold">
              {
                "\u041A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439:"
              }
            </span>{" "}
            {order.comment}
          </div>
        )}
        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 gap-2">
          <Badge
            variant="outline"
            className={`text-xs px-2 py-0.5 ${statusConfig.badgeClass || ""}`}
            style={badgeStyle}
          >
            {statusConfig.label}
          </Badge>
          <div className="flex items-center gap-2">
            {!isKitchen &&
              order.order_type === "hall" &&
              tableSessionId &&
              onCloseTable && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(event) => {
                    event.stopPropagation();
                    onCloseTable(
                      tableSessionId,
                      tableData?.name || "\u0441\u0442\u043E\u043B",
                      tableId,
                    );
                  }}
                  className="h-8 px-2 text-xs text-red-600 border-red-200 hover:bg-red-50"
                >
                  <X className="h-3 w-3 mr-1" />
                  {
                    "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0441\u0442\u043E\u043B"
                  }
                </Button>
              )}
            {showActionButton && statusConfig.actionLabel && (
              <Button
                onClick={handleAction}
                disabled={actionDisabled}
                className={`text-white font-medium px-4 h-9 min-w-[100px] ${ctaClass}`}
              >
                {updateStatusMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  statusConfig.actionLabel
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
