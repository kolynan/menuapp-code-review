import React from "react";
import { CheckCircle2 } from "lucide-react";

export default function ReadinessBadge({ value }) {
  let colorClass = "bg-red-100 text-red-700";
  if (value >= 100) {
    colorClass = "bg-green-100 text-green-700";
  } else if (value >= 66) {
    colorClass = "bg-yellow-100 text-yellow-700";
  } else if (value >= 33) {
    colorClass = "bg-orange-100 text-orange-700";
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colorClass}`}>
      {value === 100 && <CheckCircle2 className="h-3 w-3 mr-1" />}
      {value}%
    </span>
  );
}
