import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

// Extract digits only from any value
const digits = (v) => String(v || "").replace(/\D/g, "");

// Helper to check if error is a rate limit error
const isRateLimitError = (err) => {
  const msg = (err?.message || "").toLowerCase();
  return msg.includes("rate limit") || msg.includes("429");
};

const shouldRetry = (count, err) => !isRateLimitError(err) && count < 2;

export function useHallTable({ partner, location, orderMode, t }) {
  // Parse table code param from URL
  const searchParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const tableCodeParam = (searchParams.get("table") || "").trim();

  // Compute hall mode
  const isHallMode = orderMode === "hall";

  // Table code verification state
  const [tableCodeInput, setTableCodeInput] = useState("");
  const [codeVerificationError, setCodeVerificationError] = useState(null);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [verifiedByCode, setVerifiedByCode] = useState(false);
  const [verifiedTableId, setVerifiedTableId] = useState(null);
  const [verifiedTable, setVerifiedTable] = useState(null);

  // LocalStorage helpers
  const saveTableSelection = (partnerId, tableId) => {
    if (!partnerId || !tableId) return;
    try {
      const key = `menuApp_table_${partnerId}`;
      localStorage.setItem(
        key,
        JSON.stringify({ partnerId, tableId, timestamp: Date.now() })
      );
    } catch (e) {
      console.error("Failed to save table", e);
    }
  };

  const getSavedTableSelection = (partnerId) => {
    if (!partnerId) return null;
    try {
      const key = `menuApp_table_${partnerId}`;
      const raw = localStorage.getItem(key);
      if (!raw) return null;

      const data = JSON.parse(raw);
      if (data.partnerId !== partnerId) return null;

      // expiry: 4 hours
      if (Date.now() - data.timestamp > 4 * 60 * 60 * 1000) return null;

      return data.tableId;
    } catch {
      return null;
    }
  };

  // Table by code (if provided in URL)
  const { data: resolvedTables } = useQuery({
    queryKey: ["tableByCode", partner?.id, tableCodeParam],
    enabled: !!partner?.id && !!tableCodeParam && isHallMode,
    retry: shouldRetry,
    queryFn: () => base44.entities.Table.filter({ partner: partner.id, code: tableCodeParam }),
  });
  const resolvedTable = resolvedTables?.[0];

  // Save table selection when resolved from QR
  useEffect(() => {
    if (partner?.id && resolvedTable?.id) saveTableSelection(partner.id, resolvedTable.id);
  }, [partner?.id, resolvedTable?.id]);

  // P0-2: Restore verified table for hall mode when user entered by code (no QR),
  // so refresh keeps table + session restore works.
  useEffect(() => {
    if (!partner?.id) return;
    if (!isHallMode) return;
    // If QR param exists, resolvedTable query will handle it
    if (tableCodeParam) return;
    // Already verified (either QR resolved or code verified)
    if (resolvedTable?.id || verifiedByCode || verifiedTableId) return;

    const savedTableId = getSavedTableSelection(partner.id);
    if (!savedTableId) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await base44.entities.Table.filter({
          partner: partner.id,
          id: savedTableId,
          is_active: true,
        });

        if (cancelled) return;

        const tbl = res?.[0];
        if (!tbl?.id) return;

        setVerifiedTableId(tbl.id);
        setVerifiedTable(tbl);
        setVerifiedByCode(true);
      } catch (e) {
        // silent: if table was deleted/inactive, just don't restore
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    partner?.id,
    isHallMode,
    tableCodeParam,
    resolvedTable?.id,
    verifiedByCode,
    verifiedTableId,
  ]);

  // Auto-verify table code with debounce
  useEffect(() => {
    if (!tableCodeInput || tableCodeInput.length < 2 || isVerifyingCode || verifiedByCode) return;
    
    const timer = setTimeout(() => {
      verifyTableCode(tableCodeInput);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [tableCodeInput, verifiedByCode]);

  // Table code verification handler (with fixed-length support)
  const verifyTableCode = async (inputCode) => {
    if (isVerifyingCode) return;

    setCodeVerificationError(null);
    setIsVerifyingCode(true);

    try {
      const inputDigits = digits(inputCode);

      // Get expected code length from partner settings
      const expectedLength = partner?.table_code_length || 5;
      const minLength = Math.max(3, Math.min(8, expectedLength));

      // Validate exact length requirement (for fixed-length codes)
      if (!inputDigits) {
        setCodeVerificationError(t('x.hall.error_empty_code') || t('x.hall.error_min_length'));
        return;
      }
      
      if (inputDigits.length !== minLength) {
        setCodeVerificationError(
          t('cart.verify.error_length') || 
          t('x.hall.error_min_length') || 
          `Код должен быть ${minLength} цифр`
        );
        return;
      }

      // Fetch all tables for this partner
      const tables = await base44.entities.Table.filter({
        partner: partner.id,
        is_active: true,
      });

      // Search by verification_code first (new field), fallback to code
      let foundTable = tables.find((tbl) => {
        // Try verification_code (exact match, no digit extraction)
        if (tbl.verification_code) {
          const verifyCodeNorm = String(tbl.verification_code).replace(/\D/g, '');
          if (verifyCodeNorm === inputDigits) return true;
        }
        
        // Fallback to code field (for backward compatibility)
        const codeNorm = digits(tbl.code);
        return codeNorm && codeNorm === inputDigits;
      });

      if (!foundTable) {
        setCodeVerificationError(t('hall.invalid_code') || 'Неверный код');
        return;
      }

      // Success!
      setVerifiedTableId(foundTable.id);
      setVerifiedTable(foundTable); // Save full table object for display
      setVerifiedByCode(true);
      setCodeVerificationError(null);
      setTableCodeInput("");

      // Save immediately so refresh works
      saveTableSelection(partner.id, foundTable.id);

      toast.success(t('cart.verify.table_verified') || t('x.hall.table_verified'), { id: 'mm1' });

    } catch (err) {
      console.error("Verification error:", err);
      setCodeVerificationError(t('x.hall.error_verification') || 'Ошибка проверки');
    } finally {
      setIsVerifyingCode(false);
    }
  };

  return {
    tableCodeParam,
    resolvedTable,
    isHallMode,
    tableCodeInput,
    setTableCodeInput,
    isVerifyingCode,
    verifiedByCode,
    verifiedTableId,
    verifiedTable,
    codeVerificationError,
    verifyTableCode,
  };
}