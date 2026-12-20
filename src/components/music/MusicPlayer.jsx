// In-app YouTube music player — real-time search, suggestions, audio-only playback.
// No redirect to YouTube. Playlists saved per subject in localStorage.

import { useState, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "framer-motion";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, ChevronDown, Search, Plus, Trash2, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { MUSIC_PLAYLISTS } from "@/lib/musicData";

const STORAGE_KEY = "custom_music_playlists";
const SUBJECTS = [
  { id: "focus", name: "Focus", emoji: "🎧" },
  { id: "maths", name: "Maths", emoji: "📐" },
  { id: "francais", name: "Français", emoji: "📖" },
  { id: "sciences", name: "Sciences", emoji: "⚗️" },
  { id: "hist-geo", name: "Histoire-Géo", emoji: "🌍" },
  { id: "langues", name: "Langues", emoji: "🌐" },
];

function loadCustom() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; } }
function saveCustom(lists) { localStorage.setItem(STORAGE_KEY, JSON.stringify(lists)); }
function extractVideoId(input) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) { const m = input.trim().match(p); if (m) return m[1]; }
  return null;
}

export default function MusicPlayer() {
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [customPlaylists, setCustomPlaylists] = useState(() => loadCustom());
  const [playlistIdx, setPlaylistIdx] = useState(0);
  const [trackIdx, setTrackIdx] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [addSubject, setAddSubject] = useState("focus");
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState("");

  const dragControls = useDragControls();
  const debounceRef = useRef(null);
  const iframeRef = useRef(null);

  const allPlaylists = [...MUSIC_PLAYLISTS, ...customPlaylists];
  const playlist = allPlaylists[playlistIdx];
  const track = playlist?.videos[trackIdx];
  const videoId = track?.id;
  const embedUrl = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&autoplay=1&loop=1&playlist=${videoId}&controls=0&modestbranding=1&rel=0&playsinline=1${muted ? "&mute=1" : ""}`
    : null;

  function sendCommand(func) {
    if (!iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  }
  function handlePlayPause() {
    if (!started) { setStarted(true); setPlaying(true); return; }
    if (playing) { sendCommand("pauseVideo"); setPlaying(false); }
    else { sendCommand("playVideo"); setPlaying(true); }
  }
  function handleNext() { if (playlist?.videos?.length) { setTrackIdx((trackIdx + 1) % playlist.videos.length); setStarted(true); setPlaying(true); } }
  function handlePrev() { if (playlist?.videos?.length) { setTrackIdx((trackIdx - 1 + playlist.videos.length) % playlist.videos.length); setStarted(true); setPlaying(true); } }
  function selectPlaylist(idx) { setPlaylistIdx(idx); setTrackIdx(0); setStarted(true); setPlaying(true); }
  function selectTrack(idx) { setTrackIdx(idx); setStarted(true); setPlaying(true); }
  function handleMute() { if (muted) { sendCommand("unMute"); setMuted(false); } else { sendCommand("mute"); setMuted(true); } }
  function handleIframeLoad() { if (muted) sendCommand("mute"); }

  // Real-time autocomplete suggestions (debounced 300ms)
  function handleSearchInput(value) {
    setSearchQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 2) { setSuggestions([]); setShowSuggestions(false); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("youtubeSearch", { query: value });
        setSuggestions(res?.data?.suggestions || []);
        setShowSuggestions(true);
      } catch { setSuggestions([]); }
    }, 300);
  }

  // Full search — InvokeLLM with web search finds real YouTube videos
  async function handleSearchSubmit(queryStr) {
    const q = (queryStr || searchQuery).trim();
    if (!q) return;
    setShowSuggestions(false);
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Search YouTube for videos matching: "${q}". Return the top 6 results. For each, provide the exact YouTube video ID (the 11-character ID from the URL), the title, and the channel name. Only include real, existing videos.`,
        add_context_from_internet: true,
        model: "gemini_3_flash",
        response_json_schema: {
          type: "object",
          properties: {
            results: {
              type: "array",
              items: {
                type: "object",
                properties: { video_id: { type: "string" }, title: { type: "string" }, channel: { type: "string" } },
              },
            },
          },
        },
      });
      setSearchResults(res.results || []);
    } catch { setSearchResults([]); }
    setSearching(false);
  }

  // Add video to a subject playlist + auto-play
  function addToPlaylist(vid, title) {
    const subj = SUBJECTS.find(s => s.id === addSubject);
    const updated = [...customPlaylists];
    const existingIdx = updated.findIndex(pl => pl.subject === addSubject);
    let newTrackIdx;
    let targetIdx;

    if (existingIdx >= 0) {
      const pl = { ...updated[existingIdx] };
      const existing = pl.videos.find(v => v.id === vid);
      if (existing) {
        newTrackIdx = pl.videos.findIndex(v => v.id === vid);
      } else {
        pl.videos = [...pl.videos, { id: vid, title }];
        newTrackIdx = pl.videos.length - 1;
      }
      updated[existingIdx] = pl;
      targetIdx = existingIdx;
    } else {
      updated.push({ id: `custom_${addSubject}`, name: `Ma Playlist ${subj.name}`, emoji: subj.emoji, color: "#F59E0B", subject: addSubject, custom: true, videos: [{ id: vid, title }] });
      newTrackIdx = 0;
      targetIdx = updated.length - 1;
    }

    saveCustom(updated);
    setCustomPlaylists(updated);
    setSearchResults([]);
    setSearchQuery("");

    // Auto-play the added track
    setPlaylistIdx(MUSIC_PLAYLISTS.length + targetIdx);
    setTrackIdx(newTrackIdx);
    setStarted(true);
    setPlaying(true);
  }

  function handleAddUrl() {
    setUrlError("");
    const vid = extractVideoId(urlInput);
    if (!vid) { setUrlError("Lien YouTube invalide."); return; }
    addToPlaylist(vid, "Ma vidéo");
    setUrlInput("");
    setShowUrlForm(false);
  }

  function handleDeleteVideo(plIdx, vIdx) {
    const customIdx = plIdx - MUSIC_PLAYLISTS.length;
    if (customIdx < 0 || customIdx >= customPlaylists.length) return;
    const updated = [...customPlaylists];
    const pl = { ...updated[customIdx] };
    pl.videos = pl.videos.filter((_, i) => i !== vIdx);
    if (pl.videos.length === 0) updated.splice(customIdx, 1);
    else updated[customIdx] = pl;
    saveCustom(updated);
    setCustomPlaylists(updated);
    if (playlistIdx >= MUSIC_PLAYLISTS.length + updated.length) { setPlaylistIdx(0); setTrackIdx(0); }
  }

  function clearSearch() { setSearchQuery(""); setSuggestions([]); setSearchResults([]); setShowSuggestions(false); }

  return (
    <>
      {/* Hidden audio-only iframe — persists across navigation */}
      {started && videoId && (
        <iframe key={videoId} ref={iframeRef} src={embedUrl} onLoad={handleIframeLoad} allow="autoplay; encrypted-media"
          className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none" style={{ border: "none" }} title="audio-player" />
      )}

      <div className="fixed bottom-4 right-4 z-40">
        <AnimatePresence mode="wait">
          {expanded ? (
            <motion.div key="exp" drag dragControls={dragControls} dragListener={false} dragMomentum={false} initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="w-80 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-violet-100 overflow-hidden">

              {/* Header */}
              <div onPointerDown={(e) => dragControls.start(e)} className="flex items-center justify-between px-4 py-3 cursor-grab active:cursor-grabbing touch-none" style={{ background: `linear-gradient(135deg, ${(playlist?.color || "#7C3AED")}15, ${(playlist?.color || "#7C3AED")}30)` }}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{playlist?.emoji || "🎵"}</span>
                  <p className="text-xs font-heading font-bold" style={{ color: playlist?.color || "#7C3AED" }}>Ambiance musicale</p>
                </div>
                <button onClick={() => setExpanded(false)} className="p-1.5 rounded-lg hover:bg-white/60 transition"><ChevronDown className="w-4 h-4 text-slate-400" /></button>
              </div>

              {/* Search bar + real-time suggestions */}
              <div className="p-3 border-b border-slate-100 relative">
                <div className="flex gap-1.5">
                  <div className="flex-1 relative">
                    <input value={searchQuery} onChange={e => handleSearchInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") handleSearchSubmit(); }}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      placeholder="Rechercher une musique…"
                      className="w-full pl-3 pr-8 py-2 rounded-xl text-xs font-body border-2 border-violet-100 focus:border-violet-300 outline-none" />
                    {searchQuery && <button onClick={clearSearch} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500"><X className="w-3 h-3" /></button>}
                  </div>
                  <button onClick={() => handleSearchSubmit()} disabled={searching} className="px-3 py-2 rounded-xl bg-violet-100 text-violet-600 hover:bg-violet-200 transition disabled:opacity-40">
                    {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Suggestions dropdown — real-time */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="absolute top-full left-3 right-3 mt-1 bg-white rounded-xl shadow-xl border border-violet-100 overflow-hidden z-50">
                      {suggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSearchQuery(s); setShowSuggestions(false); handleSearchSubmit(s); }}
                          className="w-full text-left px-3 py-2 text-xs font-body text-slate-600 hover:bg-violet-50 transition border-b border-slate-50 last:border-0">
                          <Search className="w-3 h-3 inline mr-1.5 text-slate-300" /> {s}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Content: search results or playlists */}
              <div className="max-h-44 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Résultats</p>
                      <select value={addSubject} onChange={e => setAddSubject(e.target.value)} className="text-[10px] font-body rounded-lg border border-violet-100 px-1.5 py-1 outline-none">
                        {SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
                      </select>
                    </div>
                    {searchResults.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 px-2 py-2 rounded-xl hover:bg-violet-50 border border-transparent hover:border-violet-100 transition">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-700 truncate font-body">{r.title}</p>
                          <p className="text-[10px] text-slate-400 truncate font-body">{r.channel}</p>
                        </div>
                        <button onClick={() => addToPlaylist(r.video_id, r.title)} className="px-2 py-1.5 rounded-lg bg-violet-500 text-white text-[10px] font-bold hover:bg-violet-600 transition flex-shrink-0">
                          <Plus className="w-3 h-3 inline" /> Ajouter
                        </button>
                      </div>
                    ))}
                  </div>
                ) : searching ? (
                  <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-violet-400" /></div>
                ) : (
                  <div className="p-3 space-y-1.5">
                    {allPlaylists.map((pl, idx) => (
                      <div key={pl.id}>
                        <button onClick={() => selectPlaylist(idx)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition ${idx === playlistIdx ? "bg-violet-50 border border-violet-200" : "hover:bg-slate-50 border border-transparent"}`}>
                          <span className="text-lg flex-shrink-0">{pl.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-700 truncate font-body">{pl.name}</p>
                            <p className="text-[10px] text-slate-400 truncate font-body">{pl.videos.length} vidéo{pl.videos.length > 1 ? "s" : ""}{pl.custom ? " · Ma playlist" : ""}</p>
                          </div>
                          {idx === playlistIdx && playing && <motion.span animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-[10px]">🔊</motion.span>}
                        </button>
                        {pl.custom && idx === playlistIdx && pl.videos.map((v, vi) => (
                          <div key={v.id} className="ml-8 flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-violet-50">
                            <button onClick={() => selectTrack(vi)} className={`text-[10px] flex-1 truncate text-left font-body ${vi === trackIdx ? "text-violet-600 font-bold" : "text-slate-500"}`}>{v.title}</button>
                            <button onClick={() => handleDeleteVideo(idx, vi)} className="text-rose-400 hover:text-rose-600"><Trash2 className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* URL paste (alternative) */}
              <AnimatePresence>
                {showUrlForm ? (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-slate-100">
                    <div className="p-3 space-y-2">
                      <input value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="Colle un lien YouTube…" className="w-full px-3 py-2 rounded-xl text-xs font-body border-2 border-violet-100 focus:border-violet-300 outline-none" />
                      {urlError && <p className="text-[10px] text-rose-500 font-body">{urlError}</p>}
                      <div className="flex gap-2">
                        <button onClick={handleAddUrl} className="flex-1 py-2 rounded-xl bg-violet-500 text-white text-xs font-bold hover:bg-violet-600 transition">Ajouter à {SUBJECTS.find(s => s.id === addSubject)?.name}</button>
                        <button onClick={() => setShowUrlForm(false)} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold">Annuler</button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <button onClick={() => setShowUrlForm(true)} className="w-full py-2.5 border-t border-slate-100 text-[11px] font-bold text-violet-600 hover:bg-violet-50 transition flex items-center justify-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Ajouter par lien YouTube
                  </button>
                )}
              </AnimatePresence>

              {/* Current track + controls */}
              <div className="px-4 py-3 border-t border-slate-100 bg-white">
                <p className="text-xs font-bold text-slate-600 truncate font-body mb-2">{track?.title || "—"}</p>
                <div className="flex items-center justify-center gap-3">
                  <button onClick={handlePrev} className="p-2 rounded-full hover:bg-violet-50 text-violet-600 transition"><SkipBack className="w-4 h-4" /></button>
                  <button onClick={handlePlayPause} className="p-3 rounded-full text-white shadow-lg transition hover:scale-105" style={{ background: playlist?.color || "#7C3AED" }}>
                    {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>
                  <button onClick={handleNext} className="p-2 rounded-full hover:bg-violet-50 text-violet-600 transition"><SkipForward className="w-4 h-4" /></button>
                  <button onClick={handleMute} className="p-2 rounded-full hover:bg-violet-50 text-violet-600 transition ml-1">
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="col" drag dragMomentum={false} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-2 bg-white/95 backdrop-blur-xl rounded-full shadow-xl border border-violet-100 pl-3 pr-1.5 py-1.5 cursor-grab active:cursor-grabbing touch-none">
              <button onClick={() => setExpanded(true)} className="flex items-center gap-2">
                <span className="text-base">{playlist?.emoji || "🎵"}</span>
                <span className="text-xs font-body text-slate-600 max-w-[110px] truncate">{playing ? track?.title : "Musique d'étude"}</span>
              </button>
              <button onClick={handlePlayPause} className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md transition hover:scale-105" style={{ background: playlist?.color || "#7C3AED" }}>
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}