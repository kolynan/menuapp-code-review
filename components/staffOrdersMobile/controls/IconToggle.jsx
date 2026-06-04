import React from "react";

export default function IconToggle({ icon: Icon, label, count, selected, onClick, tone = "neutral", countAsIcon = false }) {
  const base = "flex flex-col items-center justify-center rounded-xl border transition-all select-none active:scale-[0.97]";
  const size = "flex-1 min-w-[52px] max-w-[120px] h-14";
  const isEmpty = count === 0;

  let cls = "";
  if (tone === "neutral") {
    cls = selected
      ? (isEmpty ? "bg-slate-600 text-slate-300 border-slate-600" : "bg-slate-900 text-white border-slate-900")
      : (isEmpty ? "bg-white text-slate-300 border-slate-200" : "bg-white text-slate-600 border-slate-200");
  } else if (tone === "indigo") {
    cls = selected
      ? (isEmpty ? "bg-indigo-100/50 text-indigo-300 border-indigo-200" : "bg-indigo-50 text-indigo-700 border-indigo-300 ring-1 ring-indigo-200")
      : (isEmpty ? "bg-white text-slate-300 border-slate-200" : "bg-white text-slate-500 border-slate-200");
  } else if (tone === "fuchsia") {
    cls = selected
      ? (isEmpty ? "bg-fuchsia-100/50 text-fuchsia-300 border-fuchsia-200" : "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-300 ring-1 ring-fuchsia-200")
      : (isEmpty ? "bg-white text-slate-300 border-slate-200" : "bg-white text-slate-500 border-slate-200");
  } else {
    cls = selected
      ? (isEmpty ? "bg-teal-100/50 text-teal-300 border-teal-200" : "bg-teal-50 text-teal-700 border-teal-300 ring-1 ring-teal-200")
      : (isEmpty ? "bg-white text-slate-300 border-slate-200" : "bg-white text-slate-500 border-slate-200");
  }

  return (
    <button type="button" onClick={onClick} className={`${base} ${size} ${cls}`} aria-pressed={selected}>
      {countAsIcon ? (
        <span className={`text-xl font-bold leading-none ${isEmpty && selected ? "opacity-60" : ""}`}>{count}</span>
      ) : (
        <React.Fragment>
          <Icon className="w-5 h-5" />
          <span className="text-[10px] leading-tight opacity-70 mt-0.5">{count}</span>
        </React.Fragment>
      )}
      <span className="text-[10px] leading-tight mt-1 font-medium">{label}</span>
    </button>
  );
}
