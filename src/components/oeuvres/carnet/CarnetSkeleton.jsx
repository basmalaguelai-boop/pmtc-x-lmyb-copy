// CarnetSkeleton — Squelette de chargement thématique.
// Utilise les couleurs du genre littéraire pour éliminer tout FOUC (Flash of Unstyled Content).
// Affiché pendant le chargement asynchrone des données du carnet depuis la base.

import { CANVAS_W } from "./CarnetThemes";

export default function CarnetSkeleton({ theme }) {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Chargement du carnet de lecture" aria-live="polite">
      {/* Toolbar skeleton */}
      <div className="flex items-center gap-2 flex-wrap p-3 rounded-2xl shadow-md bg-white border border-gray-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-10 w-24 rounded-xl animate-pulse" style={{ background: theme.accent + "15" }} />
        ))}
        <div className="flex-1" />
        <div className="h-10 w-28 rounded-xl animate-pulse" style={{ background: theme.accent + "15" }} />
      </div>

      {/* Hint skeleton */}
      <div className="h-4 w-64 rounded-lg animate-pulse" style={{ background: theme.accent + "10" }} />

      {/* Page tabs skeleton */}
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-9 w-9 rounded-xl animate-pulse" style={{ background: theme.accent + "15" }} />
        ))}
      </div>

      {/* Page canvas skeleton — themed with genre colors */}
      <div className="overflow-x-auto pb-4">
        <div className="rounded-sm shadow-xl p-8 mx-auto animate-pulse" style={{
          width: CANVAS_W + 64,
          background: theme.pageBg,
          border: `1px solid ${theme.borderColor}55`,
          minHeight: 560,
          fontFamily: theme.font,
        }}>
          <div className="space-y-6" style={{ width: CANVAS_W }}>
            {/* Title skeleton */}
            <div className="h-10 rounded-lg mx-auto w-2/3" style={{ background: theme.accent + "22" }} />
            {/* Author skeleton */}
            <div className="h-5 rounded-lg mx-auto w-1/3" style={{ background: theme.accent + "11" }} />
            {/* Meta cards skeleton */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 rounded-lg" style={{ background: theme.cardBg, border: `1px solid ${theme.borderColor}33` }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-10 w-28 rounded-xl animate-pulse" style={{ background: theme.accent + "15" }} />
        <div className="h-4 w-32 rounded-lg animate-pulse" style={{ background: theme.accent + "10" }} />
        <div className="h-10 w-28 rounded-xl animate-pulse" style={{ background: theme.accent + "15" }} />
      </div>
    </div>
  );
}