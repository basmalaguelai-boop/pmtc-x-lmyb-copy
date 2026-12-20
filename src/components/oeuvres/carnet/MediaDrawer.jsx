// MediaDrawer — Canva-style media panel: Stickers, Icons, Images (Openverse API), Frames, Upload.
import { useState } from "react";
import { Search, Upload, Loader2, Shapes } from "lucide-react";
import { STICKERS } from "./CarnetThemes";
import { ICON_LIST, ICON_MAP } from "./iconLibrary";
import { FRAME_SHAPES, CLIP_PATHS } from "./frameShapes";

export default function MediaDrawer({ onAddSticker, onAddIcon, onAddImage, onUpload, theme, uploading }) {
  const [tab, setTab] = useState("stickers");
  const [iconQuery, setIconQuery] = useState("");
  const [imageQuery, setImageQuery] = useState("");
  const [imageResults, setImageResults] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState("none");

  const filteredIcons = iconQuery
    ? ICON_LIST.filter(name => name.toLowerCase().includes(iconQuery.toLowerCase()))
    : ICON_LIST;

  async function searchImages() {
    if (!imageQuery.trim()) return;
    setImageLoading(true);
    setImageResults(null);
    try {
      const q = encodeURIComponent(imageQuery.trim());
      const res = await fetch(`https://api.openverse.org/v1/images/?q=${q}&page_size=12&mature=false`);
      const data = await res.json();
      if (data?.results?.length > 0) {
        setImageResults(data.results.map(r => r.thumbnail || r.url));
      } else {
        setImageResults([]);
      }
    } catch {
      // Fallback to Picsum (random but reliable)
      const q = encodeURIComponent(imageQuery.trim());
      setImageResults(Array.from({ length: 12 }, (_, i) => `https://picsum.photos/seed/${q}${i}/200/200`));
    }
    setImageLoading(false);
  }

  function handleAddImage(url) {
    onAddImage(url, selectedFrame);
  }

  return (
    <div className="p-3 rounded-2xl shadow-lg border" style={{ background: theme.cardBg, borderColor: `${theme.borderColor}88`, borderRadius: (theme.blockStyle?.borderRadius ?? 8) + 8 }}>
      {/* Tabs */}
      <div className="flex gap-1 mb-3 p-1 rounded-xl" style={{ background: `${theme.accent}11` }}>
        {[
          { id: "stickers", label: "😀 Stickers" },
          { id: "icons", label: "🎯 Icônes" },
          { id: "images", label: "🖼️ Images" },
          { id: "upload", label: "📤 Importer" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-bold transition ${tab === t.id ? "shadow-sm" : "hover:opacity-70"}`}
            style={tab === t.id ? { background: theme.pageBg, color: theme.accent } : { color: theme.textColor, opacity: 0.6 }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Stickers */}
      {tab === "stickers" && (
        <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto">
          {STICKERS.map((s, i) => (
            <button key={i} onClick={() => onAddSticker(s)} className="text-2xl p-1.5 rounded-xl transition hover:scale-110" style={{ background: "transparent" }} onMouseEnter={e => e.currentTarget.style.background = `${theme.accent}11`} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>{s}</button>
          ))}
        </div>
      )}

      {/* Icons */}
      {tab === "icons" && (
        <div>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={iconQuery} onChange={e => setIconQuery(e.target.value)} placeholder="Rechercher une icône (livre, étoile, couronne…)"
              className="w-full pl-9 pr-3 py-2 rounded-xl border-2 text-sm focus:outline-none"
              style={{ borderColor: `${theme.borderColor}88`, background: theme.inputBg || theme.cardBg, color: theme.inputText || theme.textColor }} />
          </div>
          <div className="grid grid-cols-8 gap-1 max-h-52 overflow-y-auto">
            {filteredIcons.map(name => {
              const Icon = ICON_MAP[name];
              if (!Icon) return null;
              return (
                <button key={name} onClick={() => onAddIcon(name)} title={name}
                  className="p-2 rounded-xl transition hover:scale-110 flex items-center justify-center"
                  style={{ background: "transparent" }} onMouseEnter={e => e.currentTarget.style.background = `${theme.accent}11`} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <Icon size={22} color={theme.accent} />
                </button>
              );
            })}
            {filteredIcons.length === 0 && <p className="col-span-8 text-xs text-gray-400 text-center py-4">Aucune icône trouvée</p>}
          </div>
        </div>
      )}

      {/* Images */}
      {tab === "images" && (
        <div>
          {/* Frame shape selector */}
          <div className="flex items-center gap-1.5 mb-2 flex-wrap">
            <span className="text-[10px] font-bold text-gray-400 flex items-center gap-0.5"><Shapes className="w-3 h-3" /> Forme:</span>
            {FRAME_SHAPES.map(f => (
              <button key={f.id} onClick={() => setSelectedFrame(f.id)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition hover:scale-105"
                style={{
                  background: selectedFrame === f.id ? theme.accent : "#F3F4F6",
                  color: selectedFrame === f.id ? (theme.pageTextOnAccent || "#fff") : "#6B7280",
                }}>
                <span>{f.emoji}</span> {f.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={imageQuery} onChange={e => setImageQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && searchImages()}
                placeholder="Rechercher une image (forêt, château, mer…)"
                className="w-full pl-9 pr-3 py-2 rounded-xl border-2 text-sm focus:outline-none"
                style={{ borderColor: `${theme.borderColor}88`, background: theme.inputBg || theme.cardBg, color: theme.inputText || theme.textColor }} />
            </div>
            <button onClick={searchImages} disabled={imageLoading}
              className="px-4 py-2 rounded-xl text-sm font-bold transition hover:scale-105 disabled:opacity-50 touch-manipulation"
              style={{ background: theme.accent, color: theme.pageTextOnAccent || "#fff" }}>
              {imageLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "OK"}
            </button>
          </div>

          {/* Results */}
          {imageLoading ? (
            <div className="flex items-center justify-center py-8 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" style={{ color: theme.accent }} />
              <span className="text-xs text-gray-400">Recherche d'images…</span>
            </div>
          ) : imageResults ? (
            imageResults.length > 0 ? (
              <div className="grid grid-cols-4 gap-1.5 max-h-52 overflow-y-auto">
                {imageResults.map((url, i) => {
                  const clipPath = CLIP_PATHS[selectedFrame];
                  const isPolaroid = selectedFrame === "polaroid";
                  return (
                    <button key={i} onClick={() => handleAddImage(url)}
                      className="rounded-lg overflow-hidden border-2 transition hover:scale-105 flex items-center justify-center"
                      style={isPolaroid ? { background: "#fff", padding: 3, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" } : { borderColor: "transparent" }} onMouseEnter={e => e.currentTarget.style.borderColor = theme.accent} onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}>
                      <img src={url} alt="" className="w-full h-16 object-cover" loading="lazy"
                        style={clipPath !== "none" ? { clipPath } : {}} />
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">Aucune image trouvée. Essaie un autre mot-clé.</p>
            )
          ) : (
            <p className="text-xs text-gray-400 text-center py-4">Tape ta recherche puis clique sur OK</p>
          )}
        </div>
      )}

      {/* Upload */}
      {tab === "upload" && (
        <div className="text-center py-6">
          {/* Frame shape selector for uploads too */}
          <div className="flex items-center gap-1.5 mb-3 flex-wrap justify-center">
            <span className="text-[10px] font-bold text-gray-400">Forme:</span>
            {FRAME_SHAPES.map(f => (
              <button key={f.id} onClick={() => setSelectedFrame(f.id)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition"
                style={{ background: selectedFrame === f.id ? theme.accent : "#F3F4F6", color: selectedFrame === f.id ? "#fff" : "#6B7280" }}>
                <span>{f.emoji}</span>
              </button>
            ))}
          </div>
          <button onClick={() => onUpload(selectedFrame)} disabled={uploading}
            className="flex flex-col items-center gap-2 mx-auto p-6 rounded-2xl border-2 border-dashed transition hover:scale-105 disabled:opacity-50 touch-manipulation"
            style={{ borderColor: theme.accent + "44", color: theme.accent }}>
            {uploading ? <Loader2 className="w-8 h-8 animate-spin" /> : <Upload className="w-8 h-8" />}
            <span className="text-sm font-bold">Importer une image</span>
            <span className="text-xs opacity-60">PNG, JPG, GIF — forme: {FRAME_SHAPES.find(f => f.id === selectedFrame)?.label}</span>
          </button>
        </div>
      )}
    </div>
  );
}