import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Search, Loader2, X, Music2, Plus, Edit2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAmbientAudio } from "@/lib/useAmbientAudio";

const AMBIANCES = [
  { id: "lofi", label: "Lofi", emoji: "🎧", color: "#7C3AED", sound: "lofi" },
  { id: "rain", label: "Pluie", emoji: "🌧️", color: "#0EA5E9", sound: "rain" },
  { id: "ocean", label: "Océan", emoji: "🌊", color: "#06B6D4", sound: "ocean" },
  { id: "forest", label: "Forêt", emoji: "🌲", color: "#10B981", sound: "forest" },
  { id: "fire", label: "Feu", emoji: "🔥", color: "#F59E0B", sound: "fire" },
  { id: "white", label: "Bruit Blanc", emoji: "🏳️", color: "#94A3B8", sound: "white" },
];

const SEARCH_MAPPINGS = [
  { keys: ["pluie", "rain", "orage"], sound: "rain", title: "Pluie" },
  { keys: ["mer", "ocean", "océan", "vague"], sound: "ocean", title: "Océan" },
  { keys: ["forêt", "foret", "oiseau"], sound: "forest", title: "Forêt" },
  { keys: ["feu", "fire", "cheminée"], sound: "fire", title: "Feu de camp" },
  { keys: ["blanc", "white"], sound: "white", title: "Bruit Blanc" },
  { keys: ["lofi", "lo-fi", "beat"], sound: "lofi", title: "Lofi Ambient" },
  { keys: ["concentration", "focus", "etude"], sound: "lofi", title: "Lofi Ambient" },
];

function findAmbientSound(query) {
  const q = query.toLowerCase();
  for (const m of SEARCH_MAPPINGS) {
    if (m.keys.some(k => q.includes(k))) return m;
  }
  return null;
}

export default function FocusMusicPlayer() {
  const audio = useAmbientAudio();
  const [tab, setTab] = useState("ambient"); // "ambient" | "search"
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [volume, setVolume] = useState(0.3);

  // YouTube search state
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [ytVideoId, setYtVideoId] = useState(null);
  const [ytReady, setYtReady] = useState(false);

  const iframeRef = useRef(null);
  const playerReadyRef = useRef(false);
  const debounceRef = useRef(null);

  // YouTube IFrame API readiness detection
  useEffect(() => {
    function handleMessage(e) {
      const allowed = ["https://www.youtube-nocookie.com", "https://www.youtube.com"];
      if (!allowed.includes(e.origin)) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data.event === "initialDelivery" || data.event === "infoDelivery") {
          playerReadyRef.current = true;
          setYtReady(true);
        }
      } catch {}
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const embedUrl = ytVideoId
    ? `https://www.youtube-nocookie.com/embed/${ytVideoId}?autoplay=1&controls=1&modestbranding=1&rel=0&playsinline=1`
    : null;

  function sendCommand(func) {
    if (!iframeRef.current?.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");
  }

  function playAmbient(soundType, title) {
    audio.play(soundType);
    setStarted(true);
    setPlaying(true);
    setCurrentTrack({ type: "ambient", sound: soundType, title });
    setMuted(false);
    setYtVideoId(null); // stop YouTube if playing
  }

  function playYouTube(videoId, title) {
    setYtVideoId(videoId);
    setStarted(true);
    setPlaying(true);
    setCurrentTrack({ type: "youtube", videoId, title });
    setMuted(false);
  }

  function handlePlayPause() {
    if (!started) {
      if (currentTrack?.type === "youtube") playYouTube(ytVideoId, currentTrack.title);
      else playAmbient("lofi", "Lofi");
      return;
    }
    if (playing) {
      if (currentTrack?.type === "youtube") setYtVideoId(null);
      else audio.stop();
      setPlaying(false);
    } else {
      if (currentTrack?.type === "youtube" && currentTrack?.videoId) setYtVideoId(currentTrack.videoId);
      else if (currentTrack?.sound) audio.play(currentTrack.sound);
      setPlaying(true);
    }
  }

  function handleMute() {
    if (currentTrack?.type !== "ambient") return; // YouTube has its own controls
    if (muted) { audio.setVolume(volume); setMuted(false); }
    else { audio.setVolume(0); setMuted(true); }
  }

  function handleVolumeChange(v) {
    setVolume(v);
    if (currentTrack?.type === "ambient") audio.setVolume(v);
    setMuted(false);
  }

  // Real-time auto-completion (Google-style) — debounced 200ms
  function handleSearchInput(value) {
    setSearchQuery(value);
    setShowSuggestions(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 1) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("youtubeSearch", { query: value });
        setSuggestions(res?.data?.suggestions || []);
        setShowSuggestions(true);
      } catch { setSuggestions([]); }
    }, 200);
  }

  async function handleSearchSubmit(q) {
    const query = (q || searchQuery).trim();
    if (!query) return;
    setShowSuggestions(false);
    // Check if it matches an ambient sound first
    const ambient = findAmbientSound(query);
    if (ambient) {
      playAmbient(ambient.sound, ambient.title);
      setSearchQuery("");
      return;
    }
    // Full YouTube search via LLM
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Search YouTube for study music or ambient sounds matching: "${query}". Return the top 5 results. For each, provide the exact 11-character YouTube video ID, the title, and the channel name. Only include real, existing videos suitable for studying.`,
        add_context_from_internet: true,
        model: "gemini_3_flash",
        response_json_schema: {
          type: "object",
          properties: {
            results: { type: "array", items: { type: "object", properties: { video_id: { type: "string" }, title: { type: "string" }, channel: { type: "string" } } } },
          },
        },
      });
      setSearchResults(res?.results || []);
    } catch { setSearchResults([]); }
    setSearching(false);
  }

  return (
    <>
      {/* Hidden YouTube iframe for music playback */}
      {embedUrl && (
        <iframe key={ytVideoId} ref={iframeRef} src={embedUrl} allow="autoplay; encrypted-media"
          className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none" style={{ border: "none" }} title="focus-yt-audio" />
      )}

      <div className="w-full max-w-sm mt-6 rounded-3xl bg-card border border-border shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3" style={{ background: "linear-gradient(135deg, hsl(var(--primary) / 0.08), hsl(var(--accent) / 0.08))" }}>
          <div className="flex items-center gap-2">
            <Music2 className="w-4 h-4 text-primary" />
            <p className="text-xs font-heading font-bold text-foreground">Musique d'étude</p>
            {(audio.isPlaying || (currentTrack?.type === "youtube" && playing)) && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />}
          </div>
          <div className="flex gap-1">
            <button onClick={() => setTab("ambient")} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${tab === "ambient" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>Ambiances</button>
            <button onClick={() => setTab("search")} className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${tab === "search" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>Recherche</button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === "ambient" ? (
            <motion.div key="ambient" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Ambient sounds */}
              <div className="px-3 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2 px-1">Sons générés (instantané)</p>
                <div className="flex flex-wrap gap-1.5">
                  {AMBIANCES.map(a => {
                    const active = currentTrack?.type === "ambient" && currentTrack?.sound === a.sound;
                    return (
                      <button key={a.id} onClick={() => playAmbient(a.sound, a.label)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${active ? "text-white border-transparent shadow-md" : "bg-background text-foreground border-border hover:border-foreground/20"}`}
                        style={active ? { background: a.color, borderColor: a.color } : {}}>
                        <span>{a.emoji}</span> {a.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-3">
              {/* Search bar with real-time auto-completion */}
              <div className="relative">
                <div className="flex gap-1.5">
                  <div className="flex-1 relative">
                    <input value={searchQuery} onChange={e => handleSearchInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") handleSearchSubmit(); }}
                      onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                      placeholder="Rechercher une musique, artiste, genre…"
                      className="w-full pl-3 pr-8 py-2 rounded-xl text-xs font-body bg-background border border-border focus:border-primary outline-none" />
                    {searchQuery && <button onClick={() => { setSearchQuery(""); setSuggestions([]); setSearchResults([]); setShowSuggestions(false); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="w-3 h-3" /></button>}
                  </div>
                  <button onClick={() => handleSearchSubmit()} disabled={searching} className="px-3 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition disabled:opacity-40">
                    {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* Real-time suggestions dropdown (Google-style) */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="absolute top-full left-0 right-0 mt-1 bg-card rounded-xl shadow-xl border border-border overflow-hidden z-50">
                      {suggestions.map((s, i) => (
                        <button key={i} onClick={() => { setSearchQuery(s); setShowSuggestions(false); handleSearchSubmit(s); }}
                          className="w-full text-left px-3 py-2 text-xs font-body text-foreground hover:bg-muted transition border-b border-border last:border-0">
                          <Search className="w-3 h-3 inline mr-1.5 text-muted-foreground" /> {s}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Search results */}
              {searching && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-xs text-muted-foreground font-body ml-2">Recherche en cours…</span>
                </div>
              )}

              {searchResults.length > 0 && (
                <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto merci-scroll">
                  {searchResults.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-muted border border-transparent hover:border-border transition">
                      <button onClick={() => playYouTube(r.video_id, r.title)} className="flex items-center gap-2 flex-1 min-w-0">
                        <Play className="w-3 h-3 text-primary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-foreground truncate font-body">{r.title}</p>
                          <p className="text-[10px] text-muted-foreground truncate font-body">{r.channel}</p>
                        </div>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {!searching && searchResults.length === 0 && searchQuery.trim().length === 0 && (
                <p className="text-[10px] text-muted-foreground font-body text-center py-2">Tape pour rechercher sur YouTube 🔍</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* YouTube controls hint */}
        {currentTrack?.type === "youtube" && (
          <div className="px-4 py-1.5 bg-blue-50 border-t border-blue-100 flex items-center justify-center gap-1.5">
            <span className="text-[10px] text-blue-600 font-body">▶️ Utilise les contrôles YouTube pour la lecture</span>
          </div>
        )}

        {/* Mini-player */}
        <div className="px-4 py-3 border-t border-border bg-background">
          <p className="text-xs font-bold text-foreground truncate font-body mb-2.5 text-center">
            {currentTrack?.title || "Choisis une ambiance ou recherche une musique"}
          </p>
          <div className="flex items-center justify-center gap-2">
            <button onClick={handlePlayPause}
              className="p-3 rounded-full text-primary-foreground shadow-lg transition hover:scale-105"
              style={{ background: "hsl(var(--primary))" }}>
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <button onClick={handleMute} className="p-2 rounded-full hover:bg-muted text-muted-foreground transition ml-1">
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          {/* Volume slider */}
          <div className="flex items-center gap-2 mt-2 px-2">
            <VolumeX className="w-3 h-3 text-muted-foreground" />
            <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
              onChange={e => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 h-1.5 rounded-full appearance-none bg-muted cursor-pointer accent-primary" />
            <Volume2 className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
      </div>
    </>
  );
}