import React from "react";
import { Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function OrderConfirmationScreen({
  items,
  totalAmount,
  guestLabel,
  orderMode,
  publicToken,
  clientName,
  formatPrice,
  onBackToMenu,
  onOpenOrders,
  onTrackOrder,
  t,
  partner,
}) {
  const primaryColor = partner?.primary_color || "#1A1A1A";

  const tr = (key, fallback) => {
    const val = typeof t === "function" ? t(key) : "";
    if (!val || typeof val !== "string") return fallback;
    const norm = val.trim();
    if (norm === key || norm.startsWith(key + ":")) return fallback;
    return norm;
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto" style={{ backgroundColor: "#faf9f7" }}>
      <div className="px-4 py-8 max-w-md mx-auto animate-[fadeInUp_0.3s_ease-out]">
        {/* CSS-only animations â€" respects prefers-reduced-motion */}
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes confirmCircle {
            to { stroke-dashoffset: 0; }
          }
          @keyframes confirmCheck {
            from { opacity: 0; transform: scale(0.5); }
            to { opacity: 1; transform: scale(1); }
          }
          @media (prefers-reduced-motion: reduce) {
            [style*="confirmCircle"],
            [style*="confirmCheck"],
            .animate-\\[fadeInUp_0\\.3s_ease-out\\] {
              animation: none !important;
              opacity: 1 !important;
              transform: none !important;
              stroke-dashoffset: 0 !important;
            }
          }
        `}</style>

        {/* Animated checkmark */}
        <div className="flex justify-center mb-6">
          <div className="relative w-20 h-20">
            <svg
              className="w-20 h-20"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="#22c55e"
                strokeWidth="4"
                fill="#f0fdf4"
                style={{
                  strokeDasharray: 226,
                  strokeDashoffset: 226,
                  animation: "confirmCircle 0.4s ease-out forwards",
                }}
              />
            </svg>
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                opacity: 0,
                animation: "confirmCheck 0.3s ease-out 0.35s forwards",
              }}
            >
              <Check className="w-10 h-10 text-green-500" strokeWidth={3} />
            </div>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-center text-slate-800 mb-6">
          {tr("confirmation.title", "Order sent!")}
        </h2>

        {/* Order summary card */}
        <Card className="mb-6">
          <CardContent className="p-4">
            {/* Items list */}
            <div className="space-y-2 mb-3">
              {items.map((item, idx) => (
                <div
                  key={item.dishId || idx}
                  className="flex justify-between items-center text-sm"
                >
                  <span className="text-slate-700">
                    {item.name}{" "}
                    <span className="text-slate-400">x{item.quantity}</span>
                  </span>
                  <span className="text-slate-700 font-medium tabular-nums">
                    {formatPrice(Math.round(item.price * item.quantity * 100) / 100)}
                  </span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="border-t border-slate-200 pt-3 mt-3">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-800">
                  {tr("confirmation.total", "Total")}
                </span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {formatPrice(parseFloat(Number(totalAmount).toFixed(2)))}
                </span>
              </div>
            </div>

            {/* Client name (pickup/delivery) */}
            {clientName && orderMode !== "hall" && (
              <p className="text-sm text-slate-500 mt-1">
                {tr("confirmation.client_name", "Name")}: {clientName}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Secondary actions in scroll content â€" CV-NEW-04 split (S338) */}
        <div className="flex flex-col items-center gap-3 mt-6 mb-24">
          {/* Track order â€" pickup/delivery only (GAP-02: navigate to embedded status view) */}
          {orderMode !== "hall" && publicToken && (
            <Button
              variant="ghost"
              className="w-full h-12"
              style={{ color: primaryColor }}
              onClick={() => {
                onTrackOrder(publicToken);
              }}
            >
              {tr("confirmation.track_order", "Track order")}
            </Button>
          )}
          <button
            type="button"
            onClick={onOpenOrders}
            className="text-gray-600 underline text-sm"
          >
            {tr("confirmation.my_orders", "My orders")}
          </button>
        </div>
      </div>

      {/* Sticky primary CTA footer â€" CV-71 LOCKED pattern (S338 CV-NEW-04) */}
      <div
        className="sticky bottom-0 bg-white"
        style={{
          borderTop: "1px solid #eee",
          boxShadow: "0 -2px 8px rgba(0,0,0,0.03)",
          padding: "12px 16px calc(12px + env(safe-area-inset-bottom))",
        }}
      >
        <div className="max-w-md mx-auto">
          <Button
            className="w-full h-12 text-white"
            style={{ backgroundColor: primaryColor }}
            onClick={onBackToMenu}
          >
            {tr("confirmation.back_to_menu", "Back to menu")}
          </Button>
        </div>
      </div>
    </div>
  );
}
