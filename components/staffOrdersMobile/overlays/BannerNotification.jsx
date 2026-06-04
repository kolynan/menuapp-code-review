import React, { useCallback, useEffect, useRef, useState } from "react";
import { Bell, X } from "lucide-react";

/**
 * BannerNotification — in-app overlay banner for new order events.
 * Fixed at top of viewport, z-60 (above sticky header z-20, detail view z-30, modals z-40).
 * Auto-hides after 5s. Swipe-up or tap X to dismiss. Tap body → navigate to relevant group.
 * Non-blocking: pointer-events only on the banner itself, not full-screen overlay.
 *
 * Props:
 *   banner: { id, text, groupId, count } | null
 *   onDismiss: () => void
 *   onNavigate: (groupId) => void
 */
export default function BannerNotification({ banner, onDismiss, onNavigate }) {
  const [visible, setVisible] = useState(false);
  const [dismissing, setDismissing] = useState(false);
  const touchStartY = useRef(null);
  const autoHideTimer = useRef(null);
  const dismissAnimTimer = useRef(null);

  // Clear all pending timers
  const clearTimers = useCallback(() => {
    if (autoHideTimer.current) {
      clearTimeout(autoHideTimer.current);
      autoHideTimer.current = null;
    }
    if (dismissAnimTimer.current) {
      clearTimeout(dismissAnimTimer.current);
      dismissAnimTimer.current = null;
    }
  }, []);

  // Animate in on mount / new banner
  useEffect(() => {
    if (!banner) {
      setVisible(false);
      setDismissing(false);
      return;
    }
    setDismissing(false);
    // Small delay to trigger CSS transition
    const raf = requestAnimationFrame(() => setVisible(true));
    // Auto-hide after 5s
    autoHideTimer.current = setTimeout(() => {
      setDismissing(true);
      dismissAnimTimer.current = setTimeout(() => onDismiss(), 300);
    }, 5000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimers();
    };
  }, [banner?.id]);

  const handleDismiss = useCallback(() => {
    clearTimers();
    setDismissing(true);
    dismissAnimTimer.current = setTimeout(() => onDismiss(), 300);
  }, [onDismiss, clearTimers]);

  const handleTap = useCallback(() => {
    clearTimers();
    if (banner?.groupId) {
      onNavigate(banner.groupId);
    }
    setDismissing(true);
    dismissAnimTimer.current = setTimeout(() => onDismiss(), 200);
  }, [banner, onNavigate, onDismiss, clearTimers]);

  const handleTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartY.current === null) return;
      const deltaY = e.changedTouches[0].clientY - touchStartY.current;
      touchStartY.current = null;
      // Swipe up to dismiss (threshold: 30px)
      if (deltaY < -30) handleDismiss();
    },
    [handleDismiss],
  );

  if (!banner) return null;

  const translateClass =
    visible && !dismissing
      ? "translate-y-0 opacity-100"
      : "-translate-y-full opacity-0";

  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[60] flex justify-center px-3 pt-2 transition-all duration-300 ease-out ${translateClass}`}
      style={{ pointerEvents: "none" }}
    >
      <div
        className="w-full max-w-md bg-indigo-600 text-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-3"
        style={{ pointerEvents: "auto" }}
        onClick={handleTap}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="alert"
        aria-live="assertive"
      >
        <Bell className="w-5 h-5 shrink-0" />
        <span className="flex-1 text-sm font-medium leading-tight">
          {banner.text}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30"
          aria-label="Закрыть"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
