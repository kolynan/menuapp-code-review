import React from "react";
import { AlertCircle, X as XIcon } from "lucide-react";

export default function RedirectBanner({ redirectBanner, onClose, t }) {
  if (!redirectBanner) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-amber-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            {t('redirect.banner_prefix')} «{redirectBanner.originalMode}» → «{redirectBanner.newMode}»
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-amber-600 hover:text-amber-800"
        >
          <XIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}