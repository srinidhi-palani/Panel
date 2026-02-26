"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";

const defaultApps = [
  { id: "account", name: "Account", href: "/account", icon: "/icons/account.svg" },
  { id: "drive", name: "Drive", href: "/drive", icon: "/icons/drive.svg" },
  { id: "gmail", name: "Gmail", href: "/gmail", icon: "/icons/gmail.svg" },
  { id: "youtube", name: "YouTube", href: "/youtube", icon: "/icons/youtube.svg" },
  { id: "gemini", name: "Gemini", href: "/gemini", icon: "/icons/gemini.svg" },
  { id: "maps", name: "Maps", href: "/maps", icon: "/icons/maps.svg" },
  { id: "search", name: "Search", href: "/search", icon: "/icons/search.svg" },
  { id: "calendar", name: "Calendar", href: "/calendar", icon: "/icons/calendar.svg" },
  { id: "news", name: "News", href: "/news", icon: "/icons/news.svg" },
];

export default function AppsLauncher() {
  const [open, setOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [editMode, setEditMode] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  /* LOAD */
  useEffect(() => {
    const saved = localStorage.getItem("appsFavs");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  /* SAVE */
  useEffect(() => {
    localStorage.setItem("appsFavs", JSON.stringify(favorites));
  }, [favorites]);

  /* CLOSE */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setEditMode(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const favoriteApps = defaultApps.filter(a => favorites.includes(a.id));
  const otherApps = defaultApps.filter(a => !favorites.includes(a.id));

  /* DRAG START */
  const onDragStart = (e: React.DragEvent, id: string) => {
    if (!editMode) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData("appId", id);
    e.dataTransfer.effectAllowed = "move";
  };

  /* DROP TO FAVORITES */
  const onDropToFavorites = (e: React.DragEvent) => {
    e.preventDefault();
    if (!editMode) return;

    const id = e.dataTransfer.getData("appId");
    if (!id) return;

    setFavorites(prev => {
      if (prev.includes(id)) return prev;
      return [...prev, id];
    });
  };

  /* REORDER FAVORITES */
  const onDropReorder = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!editMode) return;

    const draggedId = e.dataTransfer.getData("appId");
    if (!favorites.includes(draggedId)) return;

    const updated = [...favorites];
    const from = updated.indexOf(draggedId);
    const to = updated.indexOf(targetId);

    updated.splice(from, 1);
    updated.splice(to, 0, draggedId);

    setFavorites(updated);
  };

  /* REMOVE FROM FAVORITES */
  const onDropRemove = (e: React.DragEvent) => {
    e.preventDefault();
    if (!editMode) return;

    const id = e.dataTransfer.getData("appId");
    setFavorites(prev => prev.filter(f => f !== id));
  };

  return (
    <div className="relative" ref={ref}>
      {/* 9 dots */}
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-full hover:bg-gray-300"
      >
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <span key={i} className="w-1.5 h-1.5 bg-gray-800 rounded-full" />
          ))}
        </div>
      </button>

      {/* PANEL */}
      {open && (
        <div
          className="absolute right-0 mt-3 w-80 max-h-96 bg-gray-900 text-white rounded-2xl shadow-2xl p-4 flex flex-col z-50"
          onDragOver={(e) => editMode && e.preventDefault()}
          onDrop={onDropRemove}
        >
          {/* HEADER */}
          <div className="flex justify-between items-center mb-2 relative z-10">
            <span className="text-xs text-gray-400">Favorites</span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setEditMode(prev => !prev);
              }}
              className={`px-2 py-1 rounded-md hover:bg-gray-700 select-none ${
                editMode ? "text-blue-400" : "text-gray-300"
              }`}
            >
              ✏️
            </button>
          </div>

          {/* FAVORITES */}
          <div
            className="grid grid-cols-4 gap-3 mb-4 min-h-[72px]"
                onDragOver={(e) => {
                if (!editMode) return;
                    e.preventDefault();
                    e.stopPropagation();   // ⭐ IMPORTANT
                }}
                onDrop={(e) => {
                    e.stopPropagation();   // ⭐ IMPORTANT
                    onDropToFavorites(e);
                }}
            >
            {favoriteApps.map(app => (
              <div
                key={app.id}
                draggable={editMode}
                onDragStart={(e) => onDragStart(e, app.id)}
                onDragOver={(e) => editMode && e.preventDefault()}
                onDrop={(e) => {
                    e.stopPropagation();
                    onDropReorder(e, app.id);
                }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-gray-800 ${
                  editMode ? "cursor-move" : "cursor-default"
                }`}
              >
                <img src={app.icon} alt={app.name} className="w-9 h-9" />
                <span className="text-xs">{app.name}</span>
              </div>
            ))}
          </div>

          {/* ALL APPS */}
          <div className="flex-1 overflow-y-auto">
            <p className="text-xs text-gray-400 mb-2">All Apps</p>

            <div className="grid grid-cols-3 gap-4">
              {otherApps.map(app => (
                <div
                  key={app.id}
                  draggable={editMode}
                  onDragStart={(e) => onDragStart(e, app.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-800 ${
                    editMode ? "cursor-move" : "cursor-default"
                  }`}
                >
                  <Link href={app.href} className="flex flex-col items-center gap-2">
                    <img src={app.icon} alt={app.name} className="w-10 h-10" />
                    <span className="text-sm">{app.name}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}