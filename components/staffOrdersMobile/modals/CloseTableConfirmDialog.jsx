import React from "react";

export default function CloseTableConfirmDialog({
  confirm,
  onCancel,
  onConfirm,
}) {
  if (!confirm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          {`Закрыть ${confirm.tableName}?`}
        </h3>
        <p className="text-sm text-slate-600 mb-6">
          Гости больше не смогут отправлять заказы.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 active:scale-[0.98]"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 min-h-[44px] rounded-lg bg-red-600 text-white text-sm font-semibold active:scale-[0.98]"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
