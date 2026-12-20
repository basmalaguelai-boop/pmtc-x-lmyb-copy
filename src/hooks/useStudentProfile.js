import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";

// Shared cache so multiple consumers don't trigger duplicate fetches
let _cache = null;
let _promise = null;

/**
 * Hook to fetch the current user's StudentProfile.
 * Returns { profile, loading, refetch }
 * Uses a module-level cache to avoid duplicate fetches across components.
 */
export function useStudentProfile() {
  const [profile, setProfile] = useState(_cache);
  const [loading, setLoading] = useState(_cache === null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    // Deduplicate concurrent calls
    if (!_promise) {
      _promise = (async () => {
        try {
          const user = await base44.auth.me();
          if (!user) { _cache = null; return null; }
          const results = await base44.entities.StudentProfile.filter({ created_by_id: user.id });
          _cache = results?.[0] || null;
          return _cache;
        } catch {
          _cache = null;
          return null;
        } finally {
          _promise = null;
        }
      })();
    }
    const result = await _promise;
    setProfile(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (_cache !== null) {
      // Already cached — use it immediately
      setProfile(_cache);
      setLoading(false);
    } else {
      fetchProfile();
    }
  }, [fetchProfile]);

  const refetch = useCallback(async () => {
    _cache = null; // Invalidate cache before refetching
    await fetchProfile();
  }, [fetchProfile]);

  // Update the shared cache in-place (no refetch) — used by components that
  // persist profile fields directly and need the cache to stay in sync.
  const updateProfileCache = useCallback((updates) => {
    if (_cache) {
      _cache = { ..._cache, ...updates };
      setProfile(_cache);
    }
  }, []);

  return { profile, loading, refetch, updateProfileCache };
}