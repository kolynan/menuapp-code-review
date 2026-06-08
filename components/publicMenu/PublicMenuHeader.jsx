import React from "react";
import { MapPin, Globe } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ContactButtons from "./ContactButtons";

export default function PublicMenuHeader({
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
  // Find map link and filter out map type from contacts
  const mapLink = activeContactLinks.find((c) => c.type === "map");
  const contactsWithoutMap = activeContactLinks.filter((c) => c.type !== "map");

  const showContacts = contactsWithoutMap.length > 0;
  const showSwitchers = enabledLanguages.length > 1 || enabledCurrencies.length > 1;

  return (
    <div className="bg-white shadow-sm border-b px-4 py-4 relative z-20">
      <h1 className="text-xl font-bold text-slate-900 text-center">{partner.name}</h1>
      
      {partner.address && (
        mapLink && isSafeUrl(mapLink.url) ? (
          <a
            href__={mapLink.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 text-slate-500 mt-1 text-sm hover:text-indigo-600 hover:underline transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" />
            {partner.address}
          </a>
        ) : (
          <p className="flex items-center justify-center gap-1 text-slate-500 mt-1 text-sm">
            <MapPin className="w-3.5 h-3.5" />
            {partner.address}
          </p>
        )
      )}

      {(showContacts || showSwitchers) && (
        <div className="flex items-center justify-center gap-3 mt-3 flex-wrap">
          {showContacts && (
            <ContactButtons
              contacts={contactsWithoutMap}
              viewMode={viewMode}
              onContactClick={onContactClick}
            />
          )}

          {showContacts && showSwitchers && (
            <div className="h-6 w-px bg-slate-200" />
          )}

          {enabledLanguages.length > 1 && (
            <Select value={lang} onValueChange={onLangChange}>
              <SelectTrigger className="w-auto h-8 px-2 gap-1 text-sm border-slate-200">
                <Globe className="w-3.5 h-3.5 text-slate-400" />
                <SelectValue>{lang}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {enabledLanguages.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {enabledCurrencies.length > 1 && (
            <Select value={activeCurrency} onValueChange={onCurrencyChange}>
              <SelectTrigger className="w-auto h-8 px-2 gap-1 text-sm border-slate-200">
                <SelectValue>
                  {CURRENCY_SYMBOLS[activeCurrency] || activeCurrency}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {enabledCurrencies.map((c) => (
                  <SelectItem key={c} value={c}>
                    {CURRENCY_SYMBOLS[c] || c} {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
    </div>
  );
}