import React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotificationSheet({
  open,
  onClose,
  notifEnabled,
  notifPrefs,
  updateNotifPrefs,
  notifPermission,
  requestNotifPermission,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-label="Закрыть"
      />
      <div className="absolute inset-x-0 bottom-0 max-h-[70vh] bg-white rounded-t-2xl shadow-xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <span className="font-bold text-slate-900">Уведомления</span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -m-2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
            <span className="text-sm font-medium text-slate-800">
              Уведомления
            </span>
            <input
              type="checkbox"
              checked={notifEnabled}
              onChange={(e) => updateNotifPrefs({ enabled: e.target.checked })}
              className="h-5 w-5"
            />
          </label>
          <div className={notifEnabled ? "" : "opacity-50 pointer-events-none"}>
            <div className="space-y-2">
              <label className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white">
                <span className="text-sm text-slate-700">Вибрация</span>
                <input
                  type="checkbox"
                  checked={!!notifPrefs.vibrate}
                  onChange={(e) =>
                    updateNotifPrefs({ vibrate: e.target.checked })
                  }
                  className="h-5 w-5"
                />
              </label>
              <label className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white">
                <span className="text-sm text-slate-700">Звук</span>
                <input
                  type="checkbox"
                  checked={!!notifPrefs.sound}
                  onChange={(e) =>
                    updateNotifPrefs({ sound: e.target.checked })
                  }
                  className="h-5 w-5"
                />
              </label>
              <div className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 bg-white">
                <div className="flex-1">
                  <span className="text-sm text-slate-700">
                    Push-уведомления
                  </span>
                  {notifPermission !== "granted" && (
                    <div className="text-[10px] text-slate-400">
                      Нужно разрешение браузера
                    </div>
                  )}
                </div>
                {notifPermission === "granted" ? (
                  <input
                    type="checkbox"
                    checked={!!notifPrefs.system}
                    onChange={(e) =>
                      updateNotifPrefs({ system: e.target.checked })
                    }
                    className="h-5 w-5"
                  />
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={requestNotifPermission}
                    className="h-7 text-xs"
                  >
                    Разрешить
                  </Button>
                )}
              </div>
            </div>
            <div className="mt-3 text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg">
              Уведомления приходят по активным фильтрам.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
