import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Proxies Google/YouTube autocomplete suggestions — bypasses CORS.
// Returns { suggestions: string[] } for real-time search dropdown.

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { query } = await req.json();
    if (!query || query.trim().length < 1) {
      return Response.json({ suggestions: [] });
    }

    const url = `https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&hl=fr&q=${encodeURIComponent(query.trim())}`;
    const res = await fetch(url);
    const text = await res.text();

    let suggestions = [];
    try {
      // Response format: window.google.ac.h(["query",[["sug1","0","num"],...],{metadata}])
      // Extract the JSON array between first [ and last ]
      const jsonStart = text.indexOf('[');
      const jsonEnd = text.lastIndexOf(']');
      if (jsonStart >= 0 && jsonEnd > jsonStart) {
        const jsonStr = text.substring(jsonStart, jsonEnd + 1);
        const data = JSON.parse(jsonStr);
        if (Array.isArray(data) && Array.isArray(data[1])) {
          suggestions = data[1]
            .map(item => Array.isArray(item) ? item[0] : String(item))
            .filter(s => s && typeof s === 'string');
        }
      }
    } catch (_e) {
      // If parsing fails, return empty suggestions
    }

    return Response.json({ suggestions: suggestions.slice(0, 8) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});