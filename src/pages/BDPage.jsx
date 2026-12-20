// BDPage — Main BD module page: gallery, slide viewer, full reveal.
import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useCoins } from "@/lib/CoinsContext";
import BDGallery from "@/components/bd/BDGallery";
import BDEpisodeViewer from "@/components/bd/BDEpisodeViewer";
import BDFullReveal from "@/components/bd/BDFullReveal";

const POINTS_PER_CASE = 50;

export default function BDPage() {
  const { coins } = useCoins();

  const [episodes, setEpisodes] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fullRevealEpisode, setFullRevealEpisode] = useState(null);

  // Calculate total unlocked cases from coins (high water mark)
  const bdMaxPoints = Math.max(parseInt(localStorage.getItem("bd_max_points") || "0"), coins);
  localStorage.setItem("bd_max_points", String(bdMaxPoints));
  const totalUnlocked = Math.floor(bdMaxPoints / POINTS_PER_CASE);

  // Initialize + track global viewed count
  const [globalViewed, setGlobalViewed] = useState(() => {
    if (localStorage.getItem("bd_viewed_unlocked") === null) {
      localStorage.setItem("bd_viewed_unlocked", String(totalUnlocked));
      return totalUnlocked;
    }
    return parseInt(localStorage.getItem("bd_viewed_unlocked") || "0") || 0;
  });

  useEffect(() => {
    const handler = () => setGlobalViewed(parseInt(localStorage.getItem("bd_viewed_unlocked") || "0") || 0);
    window.addEventListener("bd-viewed-updated", handler);
    return () => window.removeEventListener("bd-viewed-updated", handler);
  }, []);

  // Fetch episodes + progress
  useEffect(() => {
    async function load() {
      try {
        const eps = await base44.entities.BDEpisode.filter({ status: "approved" });
        eps.sort((a, b) => (a.season || 1) - (b.season || 1) || (a.episode_number || 1) - (b.episode_number || 1));
        setEpisodes(eps);
        try {
          const prog = await base44.entities.BDProgress.list("-created_date", 100);
          const map = {};
          prog.forEach((p) => { map[p.episode_id] = p; });
          setProgressMap(map);
        } catch {}
      } catch {}
      setLoading(false);
    }
    load();
  }, []);

  // Calculate unlocked cases per episode + global offset
  const episodeUnlocks = {};
  const episodeOffsets = {};
  let rem = totalUnlocked;
  let offset = 0;
  episodes.forEach((ep) => {
    episodeOffsets[ep.id] = offset;
    const count = Math.min(rem, ep.cases?.length || 0);
    episodeUnlocks[ep.id] = count;
    rem -= count;
    offset += ep.cases?.length || 0;
  });

  // Auto-open the episode with new cases if ?open=new
  useEffect(() => {
    if (episodes.length === 0 || loading || selectedEpisode) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("open") !== "new") return;
    if (globalViewed >= totalUnlocked) return;

    let off = 0;
    for (const ep of episodes) {
      const epUnlocked = episodeUnlocks[ep.id] || 0;
      if (off + epUnlocked > globalViewed) {
        setSelectedEpisode(ep);
        break;
      }
      off += ep.cases?.length || 0;
    }
    window.history.replaceState({}, "", "/bd");
  }, [episodes, loading, globalViewed, totalUnlocked]);

  // Sync BDProgress entity
  useEffect(() => {
    if (episodes.length === 0 || loading) return;
    let r = totalUnlocked;
    episodes.forEach((ep) => {
      const count = Math.min(r, ep.cases?.length || 0);
      r -= count;
      const completed = count >= (ep.cases?.length || 0) && (ep.cases?.length || 0) > 0;
      const existing = progressMap[ep.id];
      if (!existing || existing.unlocked_cases !== count) {
        syncProgress(ep.id, count, completed, existing);
      }
    });
  }, [episodes, totalUnlocked, loading]);

  async function syncProgress(episodeId, unlockedCases, completed, existing) {
    try {
      const data = { episode_id: episodeId, unlocked_cases: unlockedCases, completed, completed_at: completed ? new Date().toISOString() : null };
      if (existing) {
        await base44.entities.BDProgress.update(existing.id, data);
        setProgressMap((prev) => ({ ...prev, [episodeId]: { ...existing, ...data } }));
      } else {
        const created = await base44.entities.BDProgress.create(data);
        setProgressMap((prev) => ({ ...prev, [episodeId]: created }));
      }
    } catch {}
  }

  function handleEpisodeComplete(ep) {
    setFullRevealEpisode(ep);
  }

  // Show full reveal
  if (fullRevealEpisode) {
    return (
      <BDFullReveal
        episode={fullRevealEpisode}
        onBack={() => { setFullRevealEpisode(null); setSelectedEpisode(null); }}
      />
    );
  }

  // Show slide viewer
  if (selectedEpisode) {
    return (
      <BDEpisodeViewer
        episode={selectedEpisode}
        unlockedCount={episodeUnlocks[selectedEpisode.id] || 0}
        globalOffset={episodeOffsets[selectedEpisode.id] || 0}
        globalViewed={globalViewed}
        onBack={() => setSelectedEpisode(null)}
        onComplete={handleEpisodeComplete}
      />
    );
  }

  // Show gallery
  return (
    <BDGallery
      episodes={episodes}
      episodeUnlocks={episodeUnlocks}
      progressMap={progressMap}
      loading={loading}
      totalUnlocked={totalUnlocked}
      coins={coins}
      onSelect={setSelectedEpisode}
    />
  );
}