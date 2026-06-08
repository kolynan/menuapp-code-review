// components/publicMenu/ContactButtons.jsx
import React from "react";
import {
  Phone,
  Mail,
  MessageCircle,
  Globe,
  MapPin,
  Link as LinkIcon,
} from "lucide-react";

function getContactIcon(type) {
  const map = {
    phone: Phone,
    whatsapp: MessageCircle,
    instagram: LinkIcon,
    facebook: LinkIcon,
    tiktok: LinkIcon,
    website: Globe,
    email: Mail,
    map: MapPin,
    custom: LinkIcon,
  };
  return map[type] || LinkIcon;
}

export default function ContactButtons({ contacts, viewMode, onContactClick }) {
  if (contacts.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      {contacts.map((link) => {
        const Icon = getContactIcon(link.type);

        if (viewMode === "full") {
          return (
            <button
              key={link.id}
              onClick={() => onContactClick(link)}
              className="h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 transition text-sm"
              title={link.label || link.url}
            >
              <Icon className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline text-slate-700">{link.label}</span>
            </button>
          );
        }

        return (
          <button
            key={link.id}
            onClick={() => onContactClick(link)}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 transition"
            title={link.label || link.url}
          >
            <Icon className="w-4 h-4 text-slate-600" />
          </button>
        );
      })}
    </div>
  );
}