import { useEffect, useMemo, useState } from "react";

const CURRENCY_SYMBOLS = {
  KZT: "₸",
  USD: "$",
  EUR: "€",
  RUB: "₽",
  GBP: "£",
  TRY: "₺",
  AED: "د.إ",
  CNY: "¥",
};

export function useCurrency({ partner, location }) {
  // Enabled currencies for switcher
  const enabledCurrencies = useMemo(() => {
    const partnerDefault = partner?.default_currency || "KZT";
    const enabled = partner?.enabled_currencies;
    const rates = partner?.currency_rates || {};
    
    if (!Array.isArray(enabled) || enabled.length === 0) {
      return [partnerDefault];
    }
    
    return enabled.filter(code => 
      code === partnerDefault || (rates[code] && rates[code] > 0)
    );
  }, [partner?.default_currency, partner?.enabled_currencies, partner?.currency_rates]);

  const defaultCurrency = partner?.default_currency || "KZT";
  const currencyRates = partner?.currency_rates || {};

  // Currency state
  const [activeCurrency, setActiveCurrency] = useState(null);

  // Initialize currency from URL or default
  useEffect(() => {
    if (!partner) return;
    const urlCurrency = new URLSearchParams(location.search).get("currency")?.toUpperCase();
    if (urlCurrency && enabledCurrencies.includes(urlCurrency)) {
      setActiveCurrency(urlCurrency);
    } else if (!activeCurrency) {
      setActiveCurrency(defaultCurrency);
    }
  }, [partner?.id, defaultCurrency, enabledCurrencies]);

  // Currency change handler
  const handleCurrencyChange = (newCurrency) => {
    setActiveCurrency(newCurrency);
    const url = new URL(window.location.href);
    if (newCurrency !== defaultCurrency) {
      url.searchParams.set("currency", newCurrency);
    } else {
      url.searchParams.delete("currency");
    }
    window.history.replaceState({}, "", url.toString());
  };

  // P1-3: Price formatting helper - handle string prices
  const formatPrice = (price) => {
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) return "—";
    
    const currency = activeCurrency || defaultCurrency;
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    
    let displayPrice = numPrice;
    if (currency !== defaultCurrency && currencyRates[currency]) {
      displayPrice = numPrice / currencyRates[currency];
    }
    
    // Display price exactly as-is (no rounding/forced decimals), keep thousands separator
    const str = displayPrice.toString();
    const parts = str.split('.');
    const intFormatted = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    const formatted = parts.length > 1 ? `${intFormatted}.${parts[1]}` : intFormatted;

    return `${formatted} ${symbol}`;
  };

  return {
    activeCurrency,
    enabledCurrencies,
    defaultCurrency,
    currencyRates,
    formatPrice,
    handleCurrencyChange,
    CURRENCY_SYMBOLS,
  };
}