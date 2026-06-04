import React, { useState } from "react";
import { Search, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MyTablesModal({
  open,
  onClose,
  tables,
  favorites,
  onToggleFavorite,
  onClearAll,
  getLinkId,
}) {
  const [search, setSearch] = useState("");

  if (!open) return null;

  const filteredTables = tables.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (t.name && t.name.toLowerCase().includes(q)) || (t.zone_name && t.zone_name.toLowerCase().includes(q));
  });

  const sortedTables = [...filteredTables].sort((a, b) => {
    const aId = getLinkId(a.id);
    const bId = getLinkId(b.id);
    const aFav = aId && favorites.includes(`table:${aId}`);
    const bFav = bId && favorites.includes(`table:${bId}`);
    if (aFav && !bFav) return -1;
    if (!aFav && bFav) return 1;
    return (a.name || "").localeCompare(b.name || "");
  });

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Закрыть" />
      <div className="absolute inset-x-0 bottom-0 max-h-[80vh] bg-white rounded-t-2xl shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-400" />
            <span className="font-bold text-slate-900">Мои столы</span>
            <span className="text-sm text-slate-500">({favorites.length})</span>
          </div>
          <button type="button" onClick={onClose} className="p-2 -m-2 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск по номеру или зоне…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sortedTables.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              {search ? "Ничего не найдено" : "Нет столов"}
            </div>
          ) : (
            sortedTables.map((table) => {
              const tId = getLinkId(table.id);
              const isFav = tId && favorites.includes(`table:${tId}`);
              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => tId && onToggleFavorite('table', tId)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                    isFav ? "bg-yellow-50 border-yellow-200" : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Star className={`w-5 h-5 ${isFav ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`} />
                    <div className="text-left">
                      <div className="font-medium text-slate-900">Стол {table.name}</div>
                      {table.zone_name && <div className="text-xs text-slate-500">{table.zone_name}</div>}
                    </div>
                  </div>
                  {isFav && <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded">Мой</span>}
                </button>
              );
            })
          )}
        </div>

        {favorites.length > 0 && (
          <div className="p-3 border-t border-slate-200">
            <Button
              variant="outline"
              size="sm"
              onClick={onClearAll}
              className="w-full text-red-600 border-red-200 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Очистить мои столы ({favorites.length})
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
