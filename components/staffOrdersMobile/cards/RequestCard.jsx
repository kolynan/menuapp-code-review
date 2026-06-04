import React from "react";
import { Bell, Loader2, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

export default function RequestCard({
  request,
  tableData,
  onAction,
  isPending,
  isFavorite,
  onToggleFavorite,
}) {
  const typeLabel =
    REQUEST_TYPE_LABELS[request.request_type] || request.request_type;
  const reqTableId = getLinkId(request.table);
  const tableLabel =
    reqTableId && tableData
      ? `\u0421\u0442\u043E\u043B ${tableData.name}`
      : request.table
        ? "\u0421\u0442\u043E\u043B ..."
        : "\u2014";
  const statusLabel =
    request.status === "new"
      ? "\u041D\u043E\u0432\u044B\u0439"
      : "\u0412 \u0440\u0430\u0431\u043E\u0442\u0435";
  const statusBadgeClass =
    request.status === "new"
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : "bg-yellow-50 text-yellow-700 border-yellow-200";
  const actionLabel =
    request.status === "new"
      ? "\u0412 \u0440\u0430\u0431\u043E\u0442\u0443"
      : "\u0413\u043E\u0442\u043E\u0432\u043E";

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3 mb-2 shadow-sm">
      <div className="flex justify-between items-start mb-1">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-600" />
          <span className="font-semibold text-slate-900 text-sm">
            {typeLabel}
          </span>
          <button
            onClick={(event) => {
              event.stopPropagation();
              onToggleFavorite("request", request.id);
            }}
            className="p-1 -m-1 active:scale-90"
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
        </div>
        <span className="text-[10px] text-slate-400">
          {formatRelativeTime(request.created_date)}
        </span>
      </div>
      <div className="text-xs text-slate-500 mb-2">{tableLabel}</div>
      {request.comment && (
        <div className="text-xs bg-slate-50 text-slate-600 p-2 rounded mb-2 border border-slate-100">
          {request.comment}
        </div>
      )}
      <div className="flex items-center justify-between">
        <Badge variant="outline" className={`text-[10px] ${statusBadgeClass}`}>
          {statusLabel}
        </Badge>
        <Button
          size="sm"
          onClick={onAction}
          disabled={isPending}
          className="h-7 px-3 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          {isPending ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            actionLabel
          )}
        </Button>
      </div>
    </div>
  );
}
