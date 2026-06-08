import React from "react";
import { Star } from "lucide-react";

export default function DishRating({ avgRating, reviewCount, onClick }) {
  // Don't render if no rating data
  if (!avgRating || avgRating === 0) return null;

  const content = (
    <>
      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
      <span className="font-medium text-slate-700">
        {avgRating.toFixed(1)}
      </span>
      <span className="text-slate-500">
        ({reviewCount || 0})
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="inline-flex items-center gap-1 text-sm hover:opacity-70 transition-opacity"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 text-sm">
      {content}
    </div>
  );
}