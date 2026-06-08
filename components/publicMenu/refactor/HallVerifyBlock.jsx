import React from "react";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function HallVerifyBlock({
  tableCodeInput,
  setTableCodeInput,
  isVerifyingCode,
  codeVerificationError,
  hallGuestCodeEnabled,
  guestCode,
  partner,
  t,
}) {
  const showGuestCode = !!(hallGuestCodeEnabled && guestCode);

  // Partner-configurable code length with safe fallback
  const tableCodeLength = React.useMemo(() => {
    const n = Number(partner?.table_code_length);
    if (Number.isFinite(n) && n > 0) return Math.max(3, Math.min(8, Math.round(n)));
    return 5;
  }, [partner?.table_code_length]);

  const codeInputRef = React.useRef(null);

  // Remove # prefix from guest code display
  const displayGuestCode = React.useMemo(() => {
    if (!guestCode) return '';
    const code = String(guestCode).trim();
    return code.startsWith('#') ? code.slice(1) : code;
  }, [guestCode]);

  // Info modal state
  const [infoModal, setInfoModal] = React.useState(null); // 'online' | 'tableCode' | null

  return (
    <div className="space-y-4">
      {/* Title + info button */}
      <div className="flex items-center justify-between mb-2">
        <p className="text-amber-900 font-semibold text-sm">
          {t('cart.verify.online_order_title') || 'Онлайн-заказ официанту'}
        </p>
        <button
          type="button"
          className="text-amber-700 hover:text-amber-900 text-sm px-2"
          onClick={() => setInfoModal('online')}
          title={t('common.info') || 'Информация'}
        >
          ⓘ
        </button>
      </div>

      {/* 1. Code input - SLOTS UI (auto-verify) */}
      <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
        <div className="flex items-center justify-between mb-3">
          <p className="text-amber-900 font-medium text-sm">
            {t('cart.verify.enter_table_code') || 'Введите код стола'}
          </p>
          <button
            type="button"
            className="text-amber-700 hover:text-amber-900 text-sm px-2"
            onClick={() => setInfoModal('tableCode')}
            title={t('common.info') || 'Информация'}
          >
            ⓘ
          </button>
        </div>

        {/* Slots UI + invisible input */}
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-3">
            <div className="relative">
              <div
                className="flex items-center gap-2"
                onClick={() => codeInputRef.current && codeInputRef.current.focus()}
              >
                <div className="flex gap-2">
                  {Array.from({ length: tableCodeLength }).map((_, idx) => {
                    const safe = String(tableCodeInput || '').replace(/\D/g, '').slice(0, tableCodeLength);
                    const ch = safe[idx] || '_';
                    return (
                      <div
                        key={idx}
                        className="w-9 h-11 rounded-lg border border-amber-200 bg-white flex items-center justify-center text-xl font-mono text-amber-900"
                      >
                        {ch}
                      </div>
                    );
                  })}
                </div>
                {isVerifyingCode && (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
                )}
              </div>

              <Input
                ref__={codeInputRef}
                type="text"
                inputMode="numeric"
                maxLength={tableCodeLength}
                value={String(tableCodeInput || '').replace(/\D/g, '').slice(0, tableCodeLength)}
                onChange={(e) => {
                  const next = String(e.target.value || '').replace(/\D/g, '').slice(0, tableCodeLength);
                  if (setTableCodeInput) setTableCodeInput(next);
                }}
                className="absolute inset-0 opacity-0 cursor-text"
                aria-label={t('cart.verify.enter_table_code') || 'Введите код стола'}
                placeholder={t('cart.verify.enter_code_placeholder') || 'Введите код'}
              />
            </div>
          </div>

          {!String(tableCodeInput || '').trim() && (
            <div className="text-center text-xs text-amber-700">
              {t('cart.verify.enter_code_placeholder') || 'Введите код'}
            </div>
          )}

          {codeVerificationError && !isVerifyingCode && (
            <div className="text-center text-xs text-red-700">
              {codeVerificationError}
            </div>
          )}
        </div>
      </div>

      {/* 2. Guest code - only if hall_guest_code_enabled */}
      {showGuestCode && (
        <>
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-slate-200"></div>
            <span className="text-sm text-slate-400">{t('common.or')}</span>
            <div className="flex-1 border-t border-slate-200"></div>
          </div>

          <div className="bg-indigo-50 rounded-lg p-4 text-center border border-indigo-200">
            <div className="text-sm text-indigo-700 mb-2">
              {t('cart.tell_code_to_waiter') || t('x.hall.guest_code_label')}
            </div>
            <div className="text-4xl font-bold text-indigo-900 font-mono tracking-widest py-2">
              {displayGuestCode}
            </div>
          </div>
        </>
      )}

      {/* 3. "Show to waiter" hint - only if NO guestCode */}
      {!showGuestCode && (
        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
          <div className="flex items-start gap-2">
            <span className="text-lg">👋</span>
            <div className="text-sm text-slate-600">
              {t('x.hall.show_waiter')}
            </div>
          </div>
        </div>
      )}

      {/* Info modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-xl shadow-lg border p-4"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-slate-900">
                {infoModal === 'online'
                  ? (t('cart.verify.info_online_title') || 'Онлайн-заказ официанту')
                  : (t('cart.verify.info_table_code_title') || 'Код стола')}
              </div>
              <button
                type="button"
                className="p-1 rounded hover:bg-slate-100 text-slate-500"
                onClick={() => setInfoModal(null)}
                aria-label={t('common.close') || 'Закрыть'}
              >
                ✕
              </button>
            </div>

            {infoModal === 'online' ? (
              <ul className="text-sm text-slate-700 list-disc pl-5 space-y-2">
                <li>{t('cart.verify.info_online_point1') || 'Заказ сразу попадает официанту'}</li>
                <li>{t('cart.verify.info_online_point2') || 'Обычно быстрее'}</li>
                <li>{t('cart.verify.info_online_point3') || 'Скидка и бонусы применяются автоматически, если доступны'}</li>
              </ul>
            ) : (
              <ul className="text-sm text-slate-700 list-disc pl-5 space-y-2">
                <li>{t('cart.verify.info_table_code_point1') || 'Код обычно указан на столе'}</li>
                <li>{t('cart.verify.info_table_code_point2') || 'Если не видно — спросите у официанта'}</li>
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}