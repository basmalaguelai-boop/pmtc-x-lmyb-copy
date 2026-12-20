import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, GraduationCap, Search, X } from "lucide-react";
import { OEUVRES, LEVELS, getOeuvresByLevel } from "@/lib/oeuvresData";
import { searchBooks } from "@/lib/fuzzySearch";
import PdfPageCover from "@/components/oeuvres/PdfPageCover";

const WOOD_BG = `
  repeating-linear-gradient(92deg, rgba(139,90,43,0.07) 0px, rgba(139,90,43,0.07) 3px, transparent 3px, transparent 9px),
  repeating-linear-gradient(88deg, rgba(101,60,30,0.05) 0px, rgba(101,60,30,0.05) 2px, transparent 2px, transparent 12px),
  linear-gradient(180deg, #C59A6D 0%, #B8895A 50%, #A67B4A 100%)
`;

const SHELF_PLANK = {
  height: 14,
  background: "linear-gradient(180deg, #8E6E4A 0%, #6B4F3A 50%, #5A3F2A 100%)",
  boxShadow: "0 4px 10px rgba(0,0,0,0.4), inset 0 1px 2px rgba(200,160,110,0.3)",
  borderTop: "1px solid #A07B5A",
};

const LEVEL_BADGE_COLORS = {
  "6ème": "#3B82F6",
  "5ème": "#10B981",
  "4ème": "#F97316",
  "3ème": "#EC4899",
  "2nde": "#8B5CF6",
  "1ère": "#64748B",
  "Terminale": "#6366F1",
};

function BookCover({ book, index }) {
  const navigate = useNavigate();
  const isBac = book.examLevel?.toLowerCase().includes("bac");

  return (
    <motion.button
      onClick={() => navigate(`/oeuvres/${book.id}`)}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.4), type: "spring", stiffness: 200, damping: 18 }}
      whileHover={{ y: -10, scale: 1.05, rotate: -1 }}
      whileTap={{ scale: 0.98 }}
      className="relative flex-shrink-0 cursor-pointer"
      style={{
        width: 110, height: 165,
        border: "4px solid #FFFFFF",
        borderRadius: 3,
        boxShadow: "0 6px 16px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.2)",
        overflow: "hidden",
        background: book.coverColors.bg,
      }}
      title={`${book.title} — ${book.author}`}
    >
      {book.coverImage ? (
        <img src={book.coverImage} alt={book.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : book.pdfPage ? (
        <PdfPageCover pageNumber={book.pdfPage} style={{ width: "100%", height: "100%" }} />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2" style={{ background: book.coverColors.bg }}>
          <div className="w-full mb-2" style={{ height: 2, background: book.coverColors.accent }} />
          <span className="font-heading font-bold text-xs leading-tight" style={{ color: book.coverColors.text }}>{book.title}</span>
          <div className="w-full mt-2 mb-2" style={{ height: 2, background: book.coverColors.accent }} />
          <span className="text-[8px]" style={{ color: book.coverColors.accent }}>{book.author}</span>
        </div>
      )}
      {isBac && (
        <div className="absolute flex items-center justify-center font-bold shadow-md"
          style={{ top: -6, right: -6, width: 26, height: 26, borderRadius: "50%", background: "#FFD700", color: "#5C3415", fontSize: 7, border: "2px solid white" }}>
          BAC
        </div>
      )}
    </motion.button>
  );
}

function ShelfRow({ level, books }) {
  const thematic = books[0]?.thematic || "";
  const badgeColor = LEVEL_BADGE_COLORS[level] || "#64748B";

  return (
    <div className="relative">
      <div className="flex items-center gap-3 px-4 sm:px-8 pt-6 pb-2">
        <div className="flex items-center justify-center rounded-xl px-3 py-1.5 shadow-md" style={{ background: badgeColor }}>
          <GraduationCap className="w-4 h-4 text-white mr-1.5" />
          <span className="font-heading font-bold text-white text-sm">{level}</span>
        </div>
        <p className="text-xs text-amber-100/80 font-body italic truncate">{thematic}</p>
        <span className="text-[10px] text-amber-100/50 ml-auto whitespace-nowrap">{books.length} œuvres</span>
      </div>

      <div className="flex items-end justify-center gap-2 sm:gap-4 px-4 sm:px-8 pt-3 pb-1 overflow-x-auto scrollbar-hide" style={{ minHeight: 180 }}>
        {books.length === 0 ? (
          <p className="text-xs text-white/40 italic py-10 font-body">Étagère à venir</p>
        ) : (
          books.map((book, i) => <BookCover key={book.id} book={book} index={i} />)
        )}
      </div>
      <div style={SHELF_PLANK} />
    </div>
  );
}

export default function FrenchBookshelf() {
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    return searchBooks(searchQuery, OEUVRES);
  }, [searchQuery]);

  const shelves = useMemo(() => {
    if (selectedLevel === "all") return LEVELS.map(level => ({ level, books: getOeuvresByLevel(level) }));
    return [{ level: selectedLevel, books: getOeuvresByLevel(selectedLevel) }];
  }, [selectedLevel]);

  const totalBooks = OEUVRES.length;

  return (
    <div className="max-w-5xl mx-auto">
      {/* Search bar */}
      <div className="mb-3 px-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-100/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par titre ou auteur… (ex: miserables, ronsar, odise)"
            className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-white/15 text-amber-50 placeholder:text-amber-100/40 border border-white/20 outline-none focus:bg-white/25 focus:border-white/40 transition text-sm font-body"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-100/60 hover:text-amber-50 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter bar */}
      {!searchQuery && (
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-100" />
            <span className="text-xs text-amber-100/80 font-body">{totalBooks} œuvres au programme</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            <button
              onClick={() => setSelectedLevel("all")}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${selectedLevel === "all" ? "bg-amber-100 text-amber-900" : "bg-white/10 text-amber-100/70 hover:bg-white/20"}`}
            >
              Tous
            </button>
            {LEVELS.map(lvl => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${selectedLevel === lvl ? "text-white shadow-md" : "bg-white/10 text-amber-100/70 hover:bg-white/20"}`}
                style={selectedLevel === lvl ? { background: LEVEL_BADGE_COLORS[lvl] } : {}}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search results or Bookshelf */}
      {searchResults ? (
        searchResults.length > 0 ? (
          <div
            className="rounded-2xl shadow-2xl overflow-hidden"
            style={{ background: WOOD_BG, border: "6px solid #8E6E4A", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
          >
            <div className="py-2 px-4" style={{ background: "linear-gradient(180deg, #8E6E4A 0%, #6B4F3A 100%)" }}>
              <span className="font-heading font-bold text-amber-100 text-sm">
                🔍 {searchResults.length} résultat{searchResults.length > 1 ? "s" : ""} pour « {searchQuery} »
              </span>
            </div>
            <div className="flex items-end justify-center gap-2 sm:gap-4 flex-wrap p-6" style={{ minHeight: 200 }}>
              {searchResults.map((book, i) => <BookCover key={book.id} book={book} index={i} />)}
            </div>
            <div style={SHELF_PLANK} />
          </div>
        ) : (
          <div className="rounded-2xl p-8 text-center bg-white/10 border border-white/20">
            <p className="text-amber-100/80 text-sm font-body">
              Aucune œuvre trouvée pour « {searchQuery} ». Essayez une autre recherche.
            </p>
          </div>
        )
      ) : (
        <div
          className="rounded-2xl shadow-2xl overflow-hidden"
          style={{ background: WOOD_BG, border: "6px solid #8E6E4A", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}
        >
          <div className="py-2 px-4 text-center"
            style={{ background: "linear-gradient(180deg, #8E6E4A 0%, #6B4F3A 100%)", borderBottom: "3px solid #C9A227" }}>
            <span className="font-heading font-bold text-amber-100 text-sm tracking-wide" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>
              📚 Bibliothèque des Œuvres au Programme · 6e → Terminale
            </span>
          </div>

          <div className="py-2">
            <AnimatePresence mode="popLayout">
              {shelves.map(({ level, books }) => (
                <ShelfRow key={level} level={level} books={books} />
              ))}
            </AnimatePresence>
          </div>

          <div className="py-3 text-center" style={{ background: "linear-gradient(180deg, #A67B4A 0%, #8E6E4A 100%)" }}>
            <svg width="80" height="24" viewBox="0 0 80 24" fill="none">
              <path d="M40 4 Q30 8 20 12 Q30 16 40 20 Q50 16 60 12 Q50 8 40 4" stroke="#FFFFFF" strokeWidth="1.5" fill="none" opacity="0.8" />
              <circle cx="40" cy="12" r="2" fill="#FFFFFF" opacity="0.8" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}