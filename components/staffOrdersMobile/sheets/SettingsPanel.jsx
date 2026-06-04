import React from "react";
import { ShoppingBag, Truck, Utensils, X } from "lucide-react";
import IconToggle from "@/components/staffOrdersMobile/controls/IconToggle";

export default function SettingsPanel({
  open,
  onClose,
  pollingInterval,
  onChangePollingInterval,
  sortMode,
  onChangeSortMode,
  selectedTypes,
  onToggleChannel,
  channelCounts,
  pollingOptions,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <button type="button" className="absolute inset-0 bg-black/30" onClick={onClose} aria-label="Закрыть" />
      <div className="absolute inset-x-0 bottom-0 max-h-[80vh] bg-white rounded-t-2xl shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <span className="font-bold text-slate-900">Настройки</span>
          <button type="button" onClick={onClose} className="p-2 -m-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Channels */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-700">Каналы заказов</div>
            <div className="flex gap-2">
              <IconToggle
                icon={Utensils}
                label="Зал"
                count={channelCounts.hall}
                selected={selectedTypes.includes("hall")}
                onClick={() => onToggleChannel("hall")}
                tone="indigo"
              />
              <IconToggle
                icon={ShoppingBag}
                label="Самовыв"
                count={channelCounts.pickup}
                selected={selectedTypes.includes("pickup")}
                onClick={() => onToggleChannel("pickup")}
                tone="fuchsia"
              />
              <IconToggle
                icon={Truck}
                label="Доставка"
                count={channelCounts.delivery}
                selected={selectedTypes.includes("delivery")}
                onClick={() => onToggleChannel("delivery")}
                tone="teal"
              />
            </div>
          </div>

          {/* Polling */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-700">Автообновление</div>
            <div className="grid grid-cols-5 gap-2">
              {pollingOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangePollingInterval(opt.value)}
                  className={`py-2 px-1 text-sm rounded-lg border transition-all ${
                    pollingInterval === opt.value
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Mode */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-slate-700">Сортировка</div>
            <div className="space-y-2">
              <label
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  sortMode === "priority"
                    ? "bg-indigo-50 border-indigo-300 ring-1 ring-indigo-200"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
                onClick={() => onChangeSortMode("priority")}
              >
                <input
                  type="radio"
                  name="sortMode"
                  checked={sortMode === "priority"}
                  onChange={() => onChangeSortMode("priority")}
                  className="mt-0.5"
                />
                <div>
                  <div className="text-sm font-medium text-slate-900">По приоритету</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Готов → Новый → Готовится → Принят
                  </div>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  sortMode === "time"
                    ? "bg-indigo-50 border-indigo-300 ring-1 ring-indigo-200"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
                onClick={() => onChangeSortMode("time")}
              >
                <input
                  type="radio"
                  name="sortMode"
                  checked={sortMode === "time"}
                  onChange={() => onChangeSortMode("time")}
                  className="mt-0.5"
                />
                <div>
                  <div className="text-sm font-medium text-slate-900">По времени</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Используйте ↑↓ для переключения направления
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
