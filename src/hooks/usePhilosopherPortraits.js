import { useState, useEffect } from "react";

// ── Cache global des portraits (Wikipedia REST API) ──
const portraitCache = {};

export async function fetchPhilosopherPortrait(name) {
  if (!name) return null;
  if (portraitCache[name] !== undefined) return portraitCache[name];
  try {
    const res = await fetch(`https://fr.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`);
    if (!res.ok) { portraitCache[name] = null; return null; }
    const data = await res.json();
    const url = data.thumbnail?.source || data.originalimage?.source || null;
    portraitCache[name] = url;
    return url;
  } catch {
    portraitCache[name] = null;
    return null;
  }
}

export function usePhilosopherPortraits(names) {
  const [portraits, setPortraits] = useState({});
  const key = Array.isArray(names) ? names.join("|") : String(names || "");

  useEffect(() => {
    let active = true;
    const namesList = Array.isArray(names) ? names : [names];
    const toFetch = namesList.filter((n) => n && portraitCache[n] === undefined);

    // Load from cache immediately
    const cached = {};
    namesList.forEach((n) => { if (n && portraitCache[n]) cached[n] = portraitCache[n]; });
    if (Object.keys(cached).length) setPortraits(cached);

    if (toFetch.length === 0) return;
    Promise.all(toFetch.map(async (n) => [n, await fetchPhilosopherPortrait(n)]))
      .then((results) => {
        if (!active) return;
        setPortraits((prev) => {
          const next = { ...prev };
          results.forEach(([n, url]) => { if (url) next[n] = url; });
          return next;
        });
      });
    return () => { active = false; };
  }, [key]);

  return portraits;
}

export function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}