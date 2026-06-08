import React from "react";
import { Image as ImageIcon } from "lucide-react";
import PublicMenuHeader from "@/components/publicMenu/PublicMenuHeader";

export default function EmptyMenuState({
  partner,
  activeContactLinks,
  viewMode,
  enabledLanguages,
  enabledCurrencies,
  lang,
  activeCurrency,
  onLangChange,
  onCurrencyChange,
  onContactClick,
  isSafeUrl,
  t,
  CURRENCY_SYMBOLS,
}) {
  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans">
      <PublicMenuHeader
        partner={partner}
        activeContactLinks={activeContactLinks}
        viewMode={viewMode}
        enabledLanguages={enabledLanguages}
        enabledCurrencies={enabledCurrencies}
        lang={lang}
        activeCurrency={activeCurrency}
        onLangChange={onLangChange}
        onCurrencyChange={onCurrencyChange}
        onContactClick={onContactClick}
        isSafeUrl={isSafeUrl}
        t={t}
        CURRENCY_SYMBOLS={CURRENCY_SYMBOLS}
      />

      <div className="flex flex-col items-center justify-center py-24 px-4">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
          <ImageIcon className="w-8 h-8 text-slate-400" />
        </div>
        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          {t('menu.forming')}
        </h2>
        <p className="text-slate-500 text-center max-w-sm">
          {t('menu.forming_desc')}
        </p>
      </div>
    </div>
  );
}