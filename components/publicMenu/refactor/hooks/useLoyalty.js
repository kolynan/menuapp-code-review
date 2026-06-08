import { useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

export function useLoyalty({ partner, cartTotalAmount }) {
  // Loyalty state
  const [customerEmail, setCustomerEmail] = useState('');
  const [loyaltyAccount, setLoyaltyAccount] = useState(null);
  const [loyaltyLoading, setLoyaltyLoading] = useState(false);
  const [redeemedPoints, setRedeemedPoints] = useState(0);
  const emailDebounceRef = useRef(null);

  // Debounced email search for loyalty account
  useEffect(() => {
    if (emailDebounceRef.current) {
      clearTimeout(emailDebounceRef.current);
    }

    const trimmed = customerEmail.trim();
    if (!trimmed || !partner?.id) {
      setLoyaltyAccount(null);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setLoyaltyAccount(null);
      return;
    }

    emailDebounceRef.current = setTimeout(async () => {
      setLoyaltyLoading(true);
      try {
        const emailLower = trimmed.toLowerCase();
        const accounts = await base44.entities.LoyaltyAccount.filter({
          partner: partner.id,
          email: emailLower
        });
        
        if (accounts && accounts.length > 0) {
          setLoyaltyAccount(accounts[0]);
        } else {
          setLoyaltyAccount(null);
        }
      } catch (err) {
        console.error('Failed to load loyalty account:', err);
        setLoyaltyAccount(null);
      } finally {
        setLoyaltyLoading(false);
      }
    }, 500);

    return () => {
      if (emailDebounceRef.current) {
        clearTimeout(emailDebounceRef.current);
      }
    };
  }, [customerEmail, partner?.id]);

  // Reset loyalty when partner changes
  useEffect(() => {
    setCustomerEmail('');
    setLoyaltyAccount(null);
    setRedeemedPoints(0);
  }, [partner?.id]);

  // Loyalty calculations
  const loyaltyEnabled = partner?.loyalty_enabled === true;
  const discountEnabled = partner?.discount_enabled === true;

  const discountAmount = useMemo(() => {
    if (!discountEnabled) return 0;
    const canApply = partner?.discount_allow_anonymous === true || (customerEmail && customerEmail.trim());
    if (!canApply) return 0;
    return Math.floor(cartTotalAmount * (partner?.discount_percent || 0) / 100);
  }, [discountEnabled, partner?.discount_allow_anonymous, partner?.discount_percent, customerEmail, cartTotalAmount]);

  const pointsDiscountAmount = useMemo(() => {
    return redeemedPoints * (partner?.loyalty_redeem_rate || 1);
  }, [redeemedPoints, partner?.loyalty_redeem_rate]);

  const finalTotal = useMemo(() => {
    return Math.max(0, cartTotalAmount - discountAmount - pointsDiscountAmount);
  }, [cartTotalAmount, discountAmount, pointsDiscountAmount]);

  const earnedPoints = useMemo(() => {
    if (!loyaltyEnabled) return 0;
    return Math.floor(finalTotal * (partner?.loyalty_order_percent || 0) / 100);
  }, [loyaltyEnabled, finalTotal, partner?.loyalty_order_percent]);

  const maxRedeemPoints = useMemo(() => {
    if (!loyaltyAccount?.balance) return 0;
    const maxByBalance = loyaltyAccount.balance;
    const maxByPercent = Math.floor(
      cartTotalAmount * (partner?.loyalty_max_redeem_percent || 0) / 100 / (partner?.loyalty_redeem_rate || 1)
    );
    return Math.min(maxByBalance, maxByPercent);
  }, [loyaltyAccount?.balance, cartTotalAmount, partner?.loyalty_max_redeem_percent, partner?.loyalty_redeem_rate]);

  return {
    customerEmail,
    setCustomerEmail,
    loyaltyAccount,
    setLoyaltyAccount,
    loyaltyLoading,
    redeemedPoints,
    setRedeemedPoints,
    discountAmount,
    pointsDiscountAmount,
    finalTotal,
    earnedPoints,
    maxRedeemPoints,
  };
}