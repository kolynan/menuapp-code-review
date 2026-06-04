import React, { useState } from "react";
import { ChevronDown, ChevronRight, HelpCircle, LogOut, Star, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProfileSheet({
  open,
  onClose,
  staffName,
  staffRole,
  partnerName,
  isKitchen,
  favoritesCount,
  onOpenMyTables,
  onLogout,
  roleLabels,
}) {
  const [helpExpanded, setHelpExpanded] = useState(false);

  if (!open) return null;

  const roleLabel = roleLabels[staffRole] || staffRole || "Сотрудник";

  const waiterHelpItems = [
    "«Мои» — заказы, которые вы взяли в работу",
    "«Свободные» — новые заказы, возьмите любой",
    "«Принять» — взять заказ себе",
    "«Выдать» — когда отдали заказ гостю",
    "⭐ — отметьте свои столы для быстрого доступа",
  ];

  const kitchenHelpItems = [
    "Здесь только заказы, переданные на кухню",
    "«Готово» — блюдо готово, официант заберёт",
    "Запросы гостей (счёт, салфетки) вам не показываются",
    "Заказы со статусом «Новый» вам не видны",
  ];

  const helpItems = isKitchen ? kitchenHelpItems : waiterHelpItems;

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Закрыть" />
      <div className="absolute inset-x-0 bottom-0 max-h-[85vh] bg-white rounded-t-2xl shadow-xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                <User className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900">{staffName || "Сотрудник"}</div>
                <div className="text-sm text-slate-500">
                  {roleLabel} · {partnerName || "Ресторан"}
                </div>
              </div>
            </div>
            <button type="button" onClick={onClose} className="p-2 -m-2 text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* My Tables (only for non-kitchen) */}
          {!isKitchen && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMyTables();
              }}
              className="w-full flex items-center justify-between p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Star className={`w-5 h-5 ${favoritesCount > 0 ? "fill-yellow-400 text-yellow-400" : "text-slate-400"}`} />
                <span className="font-medium text-slate-900">Мои столы</span>
                {favoritesCount > 0 && (
                  <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                    {favoritesCount}
                  </span>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          )}

          {/* Help Section */}
          <div className="border-b border-slate-100">
            <button
              type="button"
              onClick={() => setHelpExpanded(!helpExpanded)}
              className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-slate-400" />
                <span className="font-medium text-slate-900">Как работать</span>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${helpExpanded ? "rotate-180" : ""}`} />
            </button>

            {helpExpanded && (
              <div className="px-4 pb-4">
                <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                  {helpItems.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Logout */}
        <div className="p-4 border-t border-slate-200">
          <Button
            variant="outline"
            onClick={onLogout}
            className="w-full text-red-600 border-red-200 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Выйти
          </Button>
        </div>
      </div>
    </div>
  );
}
