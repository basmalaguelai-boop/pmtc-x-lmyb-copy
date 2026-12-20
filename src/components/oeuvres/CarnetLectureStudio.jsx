// CarnetLectureStudio — Studio éditeur "Mini-Canva" pour le Carnet de Lecture.
// Canvas avec blocs draggable, thèmes avec layouts, tiroir média, export visuel.

import { useState, useCallback, useRef, useEffect, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, Palette, Type, Download, Save, CheckCircle, Sparkles, Move, Plus, Loader2, Trash2, WifiOff, Wifi, Sliders } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { CARNET_THEMES, FONTS, PAGE_LABELS, LAYOUTS, CANVAS_W } from "./carnet/CarnetThemes";
import { ICON_MAP } from "./carnet/iconLibrary";
import CarnetPage from "./carnet/CarnetPage";
import CarnetSkeleton from "./carnet/CarnetSkeleton";
import MediaDrawer from "./carnet/MediaDrawer";
import CarnetStyleCustomizer from "./carnet/CarnetStyleCustomizer";
import { base44 } from "@/api/base44Client";
import { listCarnets, loadCarnet, saveCarnet, createCarnet, deleteCarnet, syncPendingCarnets } from "@/lib/carnetStorage";
import { useOnlineStatus } from "@/lib/offlineQueue";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { CLIP_PATHS } from "./carnet/frameShapes";
import PdfPageCover from "@/components/oeuvres/PdfPageCover";
import { GENRE_THEMES, GENRE_FONTS, getThemeForGenre } from "@/lib/genreThemes";

const ALL_THEMES = [...CARNET_THEMES, ...GENRE_THEMES];
const ALL_FONTS = [...FONTS, ...GENRE_FONTS];

const PAGE_COUNT = 6;

function initPages(book) {
  const baseChars = (book?.characters || []).slice(0, 4).map(c => ({ nom: c.name || "", role: c.role || "", desc: c.description || "" }));
  while (baseChars.length < 4) baseChars.push({ nom: "", role: "", desc: "" });

  const baseAxes = (book?.keyThemes || []).slice(0, 3).map(t => ({ axe: t, idee: "", exemple: "" }));
  while (baseAxes.length < 3) baseAxes.push({ axe: "", idee: "", exemple: "" });

  const baseCits = (book?.citations || []).slice(0, 3).map(c => ({ citation: c.text || "", page: c.source || "", analyse: "" }));
  while (baseCits.length < 3) baseCits.push({ citation: "", page: "", analyse: "" });

  return [
    { titre: book?.title || "", auteur: book?.author || "", annee: String(book?.year || ""), siecle: "", edition: "", eleve: "", note: 0 },
    { resume: book?.summary?.slice(0, 300) || "", events: Array(7).fill(""), eventsView: "list", lineStyle: "feutre" },
    { personnages: baseChars },
    { axes: baseAxes },
    { citations: baseCits },
    { moment: "", emotions: "", critique: "", noteFinale: 0 },
  ];
}

function cloneLayouts(style) {
  return Array.from({ length: PAGE_COUNT }, (_, i) =>
    JSON.parse(JSON.stringify(LAYOUTS[style]?.[i] || []))
  );
}

export default function CarnetLectureStudio({ book, accent, style: bookStyle }) {
  // ── Pré-chargement du thème : calcule le thème du genre AVANT le premier rendu ──
  // Élimine le FOUC (Flash of Unstyled Content) — l'utilisateur voit directement
  // les couleurs/polices/motifs du genre littéraire, sans clignotement.
  const initialThemeId = book?.genre ? (getThemeForGenre(book.genre)?.id || "amour") : "amour";
  const [pages, setPages] = useState(() => initPages(book));
  const [currentPage, setCurrentPage] = useState(0);
  const [themeId, setThemeId] = useState(initialThemeId);
  const [themeChosen, setThemeChosen] = useState(false);
  const [stickersList, setStickersList] = useState(Array(PAGE_COUNT).fill(null).map(() => []));
  const [blockLayouts, setBlockLayouts] = useState(() => {
    const initTheme = ALL_THEMES.find(t => t.id === initialThemeId) || ALL_THEMES[0];
    return cloneLayouts(initTheme.layoutStyle);
  });
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [activePanel, setActivePanel] = useState(null);
  const [customStyle, setCustomStyle] = useState(null);
  const [saveStatus, setSaveStatus] = useState("idle"); // "idle" | "saving" | "saved" | "error"
  const [loadingCarnets, setLoadingCarnets] = useState(true);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [carnetId, setCarnetId] = useState(null);
  const [carnets, setCarnets] = useState([]);
  const [uploadFrameShape, setUploadFrameShape] = useState("none");
  const [confirmAction, setConfirmAction] = useState(null); // { type, title, message, confirmLabel, onConfirm }
  const fileInputRef = useRef(null);
  const saveTimeoutRef = useRef(null);
  const statusTimeoutRef = useRef(null);
  const isLoading = useRef(true);
  const wasOffline = useRef(false);
  const isOnline = useOnlineStatus();
  const { toast } = useToast();

  const baseTheme = ALL_THEMES.find(t => t.id === themeId) || ALL_THEMES[0];
  const activeTheme = {
    ...baseTheme,
    font: customStyle?.font || baseTheme.font,
    titleFont: customStyle?.titleFont || baseTheme.titleFont,
    pageBg: customStyle?.pageBg || baseTheme.pageBg,
    textColor: customStyle?.textColor || baseTheme.textColor,
    fontScale: customStyle?.fontScale || 1,
  };

  // Regenerate block layouts when theme changes — useLayoutEffect prevents flash
  useLayoutEffect(() => {
    setBlockLayouts(cloneLayouts(baseTheme.layoutStyle));
    setSelectedBlock(null);
  }, [themeId]);

  // Load carnets from database on mount
  useEffect(() => {
    async function loadAllCarnets() {
      setLoadingCarnets(true);
      try {
        const list = await listCarnets(book?.id);
        setCarnets(list);
        if (list.length > 0) {
          setCarnetId(list[0].id);
        } else {
          const newId = await createCarnet(book?.id, "Mon Carnet");
          const updatedList = await listCarnets(book?.id);
          setCarnets(updatedList);
          setCarnetId(newId);
        }
      } catch (err) {
        toast({ title: "⚠️ Erreur", description: "Impossible de charger tes carnets. Vérifie ta connexion." });
        // Ne pas rester bloqué sur le squelette — afficher l'éditeur avec données par défaut
        setLoading(false);
      }
      setLoadingCarnets(false);
    }
    loadAllCarnets();
  }, [book?.id]);

  // Load carnet data from database when carnetId changes
  useEffect(() => {
    if (!carnetId) return;
    setLoading(true);
    isLoading.current = true;
    async function load() {
      try {
        const data = await loadCarnet(book?.id, carnetId);
        if (data) {
          if (data.pages) setPages(data.pages);
          if (data.themeId && data.themeChosen) {
            setThemeId(data.themeId);
            setThemeChosen(true);
          }
          if (data.stickersList) setStickersList(data.stickersList);
          if (data.blockLayouts) setBlockLayouts(data.blockLayouts);
          if (data.customStyle) setCustomStyle(data.customStyle);
          else if (data.customFont || data.customTitleFont) setCustomStyle({ font: data.customFont || undefined, titleFont: data.customTitleFont || undefined });
        }
      } catch (err) {
        toast({ title: "⚠️ Erreur", description: "Impossible de charger le carnet." });
      }
      setSelectedBlock(null);
      isLoading.current = false;
      setLoading(false);
    }
    load();
  }, [carnetId, book?.id]);

  // Auto-save with debounce (2s after last change)
  useEffect(() => {
    if (isLoading.current) return;
    if (!carnetId) return;

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    setSaveStatus("saving");
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await saveCarnet(book?.id, carnetId, { pages, themeId, themeChosen, stickersList, blockLayouts, customStyle });
        setSaveStatus("saved");
        statusTimeoutRef.current = setTimeout(() => setSaveStatus("idle"), 2000);
      } catch (err) {
        setSaveStatus("error");
        toast({ title: "⚠️ Sauvegarde impossible", description: "Vérifie ta connexion internet." });
      }
    }, 2000);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, [pages, themeId, themeChosen, stickersList, blockLayouts, customStyle, carnetId, book?.id]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  // Détection offline/online — toast d'avertissement discret + resync automatique
  useEffect(() => {
    if (!isOnline) {
      if (!wasOffline.current) {
        wasOffline.current = true;
        toast({
          title: "⚡ Mode hors-ligne",
          description: "Tes modifications sont enregistrées localement et seront synchronisées au retour du réseau.",
          duration: 4000,
        });
      }
    } else {
      // Connexion rétablie — resync des carnets en attente
      if (wasOffline.current) {
        wasOffline.current = false;
        syncPendingCarnets().then((count) => {
          if (count > 0) {
            toast({
              title: "✅ Modifications synchronisées",
              description: `${count} carnet${count > 1 ? "s" : ""} mis à jour sur le serveur.`,
              duration: 3000,
            });
          } else {
            toast({
              title: "📶 Connexion rétablie",
              description: "Tu es de nouveau en ligne.",
              duration: 2500,
            });
          }
        });
      }
    }
  }, [isOnline, toast]);

  // Resync au montage (au cas où des carnets sont restés en file depuis une session précédente)
  useEffect(() => {
    syncPendingCarnets().catch(() => {});
  }, []);

  const handlePageChange = useCallback((field, value) => {
    setPages(prev => prev.map((p, i) => i === currentPage ? { ...p, [field]: value } : p));
  }, [currentPage]);

  function handleBlockChange(idx, newBlock) {
    setBlockLayouts(prev => prev.map((blocks, i) =>
      i === currentPage ? blocks.map((b, bi) => bi === idx ? newBlock : b) : blocks
    ));
  }

  function addSticker(emoji) {
    const ns = { emoji, x: 40 + Math.random() * 250, y: 60 + Math.random() * 300, size: 36, rotation: 0 };
    setStickersList(prev => prev.map((s, i) => i === currentPage ? [...s, ns] : s));
  }

  function addIcon(iconName) {
    const ns = { isIcon: true, iconName, x: 40 + Math.random() * 250, y: 60 + Math.random() * 300, size: 48, rotation: 0, color: activeTheme.accent };
    setStickersList(prev => prev.map((s, i) => i === currentPage ? [...s, ns] : s));
  }

  function addImage(url, frameShape = "none") {
    const ns = { isImage: true, url, frameShape, x: 40 + Math.random() * 200, y: 60 + Math.random() * 250, size: 120, rotation: 0 };
    setStickersList(prev => prev.map((s, i) => i === currentPage ? [...s, ns] : s));
  }

  function handleStickerChange(idx, newSticker) {
    setStickersList(prev => prev.map((s, i) => i === currentPage ? s.map((st, si) => si === idx ? newSticker : st) : s));
  }

  function handleStickerRemove(idx) {
    setConfirmAction({
      type: "sticker",
      title: "Supprimer cet élément ?",
      message: "Es-tu sûr de vouloir supprimer cet élément de la page ? Cette action est irréversible.",
      confirmLabel: "Supprimer",
      onConfirm: () => {
        setStickersList(prev => prev.map((s, i) => i === currentPage ? s.filter((_, si) => si !== idx) : s));
        setConfirmAction(null);
      },
    });
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      addImage(file_url, uploadFrameShape);
    } catch (err) {
      console.error("Upload error", err);
      toast({ title: "⚠️ Upload impossible", description: "Vérifie ta connexion internet." });
    }
    setUploading(false);
    e.target.value = "";
  }

  async function handleSave() {
    setSaveStatus("saving");
    try {
      await saveCarnet(book?.id, carnetId, { pages, themeId, themeChosen, stickersList, blockLayouts, customStyle });
      setCarnets(await listCarnets(book?.id));
      setSaveStatus("saved");
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
      statusTimeoutRef.current = setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (err) {
      setSaveStatus("error");
      toast({ title: "⚠️ Sauvegarde impossible", description: "Vérifie ta connexion internet." });
    }
  }

  async function handleNewCarnet() {
    const name = window.prompt("Nom du nouveau carnet :", `Carnet — ${book?.title || "Œuvre"}`);
    if (!name) return;
    try {
      const id = await createCarnet(book?.id, name.trim());
      setCarnets(await listCarnets(book?.id));
      setCarnetId(id);
    } catch (err) {
      toast({ title: "⚠️ Erreur", description: "Impossible de créer le carnet." });
    }
  }

  function handleDeleteCarnet() {
    const carnet = carnets.find((c) => c.id === carnetId);
    setConfirmAction({
      type: "carnet",
      title: "Supprimer ce carnet ?",
      message: `Es-tu sûr de vouloir supprimer « ${carnet?.name || "ce carnet"} » ? Toutes ses pages et citations seront définitivement perdues. Cette action est irréversible.`,
      confirmLabel: "Supprimer définitivement",
      onConfirm: async () => {
        try {
          await deleteCarnet(book?.id, carnetId);
          const updatedList = await listCarnets(book?.id);
          setCarnets(updatedList);
          if (updatedList.length > 0) {
            setCarnetId(updatedList[0].id);
          } else {
            const newId = await createCarnet(book?.id, "Mon Carnet");
            setCarnets(await listCarnets(book?.id));
            setCarnetId(newId);
          }
          toast({ title: "🗑️ Carnet supprimé", description: "Le carnet a été définitivement supprimé." });
          setConfirmAction(null);
        } catch (err) {
          toast({ title: "⚠️ Suppression impossible", description: "Vérifie ta connexion internet." });
          setConfirmAction(null);
        }
      },
    });
  }

  function handleExport() {
    const html = buildExportHTML(book, pages, activeTheme, blockLayouts, stickersList);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `carnet_${(book?.title || "lecture").replace(/[^a-z0-9]/gi, "_").toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ── Squelette de chargement thématique — empêche le FOUC pendant le chargement ──
  // Le squelette utilise déjà les couleurs du genre (initialThemeId calculé plus haut).
  if (loading) {
    return <CarnetSkeleton theme={activeTheme} />;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* ── COLONNE GAUCHE : Couverture + Médias (desktop uniquement) ── */}
      <aside className="hidden lg:flex flex-col gap-4 w-72 flex-shrink-0">
        {/* Couverture du livre */}
        <div className="rounded-xl overflow-hidden shadow-2xl border-2" style={{ borderColor: activeTheme.accent, aspectRatio: "2/3" }}>
          {book?.coverImage ? (
            <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
          ) : book?.pdfPage ? (
            <PdfPageCover pageNumber={book.pdfPage} className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-3" style={{ background: book?.coverColors?.bg || activeTheme.pageBg, color: book?.coverColors?.text || activeTheme.textColor }}>
              <span className="text-3xl mb-2">📖</span>
              <span className="font-heading font-bold text-sm leading-tight">{book?.title}</span>
              <span className="text-[10px] mt-2 opacity-70">{book?.author}</span>
            </div>
          )}
        </div>
        {/* Badges genre / niveau */}
        <div className="flex gap-1.5 flex-wrap">
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${activeTheme.accent}22`, color: activeTheme.accent }}>{book?.genre}</span>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${activeTheme.accent}11`, color: activeTheme.textColor }}>{book?.level}</span>
        </div>
        {/* Tiroir Médias — toujours visible sur desktop, sous la couverture */}
        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold" style={{ color: activeTheme.textColor, fontFamily: activeTheme.titleFont }}>
            <Sparkles className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} aria-hidden="true" /> Médias
          </h3>
          <MediaDrawer
            onAddSticker={addSticker}
            onAddIcon={addIcon}
            onAddImage={addImage}
            onUpload={(frameShape) => { setUploadFrameShape(frameShape || "none"); fileInputRef.current?.click(); }}
            theme={activeTheme}
            uploading={uploading}
          />
        </div>
      </aside>

      {/* ── COLONNE DROITE : Éditeur du carnet ── */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
      {/* Carnet selector — switch between existing carnets or create new */}
      {loadingCarnets ? (
        <div className="flex items-center gap-2 px-1">
          <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: activeTheme.textColor }} />
          <span className="text-xs font-bold" style={{ color: activeTheme.textColor }}>Chargement des carnets...</span>
        </div>
      ) : carnets.length > 0 && (
        <div className="flex items-center gap-2 px-1">
          <span className="text-xs font-bold" style={{ color: activeTheme.textColor }}>📓 Carnet :</span>
          <select
            value={carnetId}
            onChange={(e) => setCarnetId(e.target.value)}
            aria-label="Choisir un carnet existant"
            className="px-3 py-1.5 rounded-xl text-xs font-bold outline-none cursor-pointer min-h-[44px]"
            style={{ border: `1px solid ${activeTheme.borderColor}55`, background: "#fff", color: activeTheme.textColor }}
          >
            {carnets.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button
            onClick={handleNewCarnet}
            aria-label="Créer un nouveau carnet de lecture"
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 min-h-[44px]"
            style={{ background: `${activeTheme.accent}18`, color: activeTheme.textColor, border: `1px solid ${activeTheme.borderColor}55` }}
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Nouveau
          </button>
          {carnets.length > 0 && (
            <button
              onClick={handleDeleteCarnet}
              aria-label="Supprimer le carnet actuel"
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 min-h-[44px] text-red-600 hover:bg-red-50"
              style={{ border: `1px solid #fecaca` }}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Supprimer
            </button>
          )}
        </div>
      )}

      {/* Top toolbar */}
      <div className="flex items-center gap-2 flex-wrap p-3 rounded-2xl shadow-md bg-white border border-gray-100" role="toolbar" aria-label="Outils du carnet de lecture">
        <button onClick={() => setActivePanel(activePanel === "theme" ? null : "theme")}
          aria-label="Changer le thème visuel du carnet"
          aria-expanded={activePanel === "theme"}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 text-white min-h-[44px]"
          style={{ background: activeTheme.accent }}>
          <Palette className="w-3.5 h-3.5" aria-hidden="true" /> {activeTheme.emoji} Thème
        </button>

        <button onClick={() => setActivePanel(activePanel === "style" ? null : "style")}
          aria-label="Personnaliser l'esthétique du carnet"
          aria-expanded={activePanel === "style"}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 text-white min-h-[44px]"
          style={{ background: activeTheme.accent }}>
          <Sliders className="w-3.5 h-3.5" aria-hidden="true" /> Personnaliser
        </button>

        <button onClick={() => setActivePanel(activePanel === "media" ? null : "media")}
          aria-label="Ouvrir le tiroir média pour ajouter stickers, icônes et images"
          aria-expanded={activePanel === "media"}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 border border-gray-200 bg-gray-50 text-gray-700 min-h-[44px] touch-manipulation lg:hidden">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Médias
        </button>

        <div className="flex-1" />

        {/* Offline indicator — avertit l'élève que les modifs sont en local */}
        {!isOnline && (
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200" role="status" aria-live="polite">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" /> Hors-ligne
          </div>
        )}

        {/* Auto-save status indicator */}
        <div className="flex items-center gap-1.5 text-xs font-bold" role="status" aria-live="polite">
          {saveStatus === "saving" && (
            <span className="flex items-center gap-1 text-amber-600">
              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" /> Sauvegarde en cours...
            </span>
          )}
          {saveStatus === "saved" && (
            <span className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-3 h-3" aria-hidden="true" /> Enregistré
            </span>
          )}
          {saveStatus === "error" && (
            <span className="flex items-center gap-1 text-red-500">
              ⚠️ Erreur de sauvegarde
            </span>
          )}
        </div>

        <button onClick={handleSave} disabled={saveStatus === "saving"}
          aria-label="Sauvegarder le carnet manuellement"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
          style={{ background: `${activeTheme.accent}18`, color: activeTheme.textColor }}>
          {saveStatus === "saving" ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Save className="w-3.5 h-3.5" aria-hidden="true" />}
          Sauvegarder
        </button>

        <button onClick={handleExport} disabled={uploading}
          aria-label="Exporter le carnet en HTML"
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white transition hover:scale-105 active:scale-95 shadow-md disabled:opacity-50 min-h-[44px]"
          style={{ background: activeTheme.accent }}>
          <Download className="w-3.5 h-3.5" aria-hidden="true" /> Exporter
        </button>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" aria-label="Importer une image personnelle" />
      </div>

      {/* Hint */}
      <div className="flex items-center gap-2 text-xs text-gray-400 px-1">
        <Move className="w-3 h-3" />
        Glisse les blocs pour les déplacer · clique sur le texte pour éditer · coin bas-droite pour redimensionner
      </div>

      {/* Panels */}
      <AnimatePresence>
        {activePanel === "theme" && (
          <motion.div key="theme-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-2xl shadow-lg bg-white border border-gray-100">
            {ALL_THEMES.map(t => (
              <button key={t.id} onClick={() => { setThemeId(t.id); setThemeChosen(true); setActivePanel(null); }}
                aria-label={`Appliquer le thème ${t.label}`}
                aria-pressed={themeId === t.id}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition hover:scale-[1.02] active:scale-95 border-2 min-h-[44px]"
                style={{ background: t.pageBg, borderColor: themeId === t.id ? t.accent : `${t.borderColor}55`, color: t.textColor }}>
                <span className="text-lg" aria-hidden="true">{t.emoji}</span>
                <div>
                  <div className="text-xs font-bold">{t.label}</div>
                  <div className="text-[10px] opacity-60">{t.description}</div>
                </div>
              </button>
            ))}
          </motion.div>
        )}

        {activePanel === "style" && (
          <CarnetStyleCustomizer
            theme={baseTheme}
            customStyle={customStyle}
            fonts={ALL_FONTS}
            onSet={(patch) => setCustomStyle(prev => ({ ...(prev || {}), ...patch }))}
            onReset={() => setCustomStyle(null)}
          />
        )}

        {activePanel === "media" && (
          <motion.div key="media-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="lg:hidden">
            <MediaDrawer
              onAddSticker={addSticker}
              onAddIcon={addIcon}
              onAddImage={addImage}
              onUpload={(frameShape) => { setUploadFrameShape(frameShape || "none"); fileInputRef.current?.click(); }}
              theme={activeTheme}
              uploading={uploading}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page navigation tabs */}
      <div className="flex gap-1.5 flex-wrap" role="tablist" aria-label="Navigation entre les pages du carnet">
        {Array.from({ length: PAGE_COUNT }).map((_, i) => (
          <button key={i} onClick={() => { setCurrentPage(i); setSelectedBlock(null); }}
            role="tab"
            aria-selected={currentPage === i}
            aria-label={`Aller à la page ${i + 1} — ${PAGE_LABELS[i]}`}
            className="px-3 py-1.5 rounded-xl text-[11px] font-bold transition hover:scale-105 active:scale-95 border min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ background: currentPage === i ? activeTheme.accent : `${activeTheme.accent}12`, color: currentPage === i ? "#fff" : activeTheme.textColor, borderColor: currentPage === i ? activeTheme.accent : `${activeTheme.borderColor}55` }}>
          {i + 1}
          </button>
        ))}
      </div>

      {/* Page editor */}
      <div className="overflow-x-auto pb-4">
        <AnimatePresence mode="wait">
          <motion.div key={currentPage} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            <CarnetPage
              pageIndex={currentPage}
              data={pages[currentPage]}
              onChange={handlePageChange}
              theme={activeTheme}
              stickers={stickersList[currentPage]}
              onStickerChange={handleStickerChange}
              onStickerRemove={handleStickerRemove}
              blocks={blockLayouts[currentPage]}
              onBlockChange={handleBlockChange}
              selectedBlock={selectedBlock}
              onSelectBlock={setSelectedBlock}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Prev / Next */}
      <div className="flex items-center justify-between">
        <button disabled={currentPage === 0} onClick={() => { setCurrentPage(p => p - 1); setSelectedBlock(null); }}
          aria-label="Page précédente"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px]"
          style={{ background: `${activeTheme.accent}18`, color: activeTheme.textColor }}>
          <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Précédent
        </button>
        <span className="text-xs font-body opacity-60" style={{ color: activeTheme.textColor }} role="status">{PAGE_LABELS[currentPage]}</span>
        <button disabled={currentPage === PAGE_COUNT - 1} onClick={() => { setCurrentPage(p => p + 1); setSelectedBlock(null); }}
          aria-label="Page suivante"
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition hover:scale-105 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed min-h-[44px]"
          style={{ background: `${activeTheme.accent}18`, color: activeTheme.textColor }}>
          Suivant <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      </div>

      {/* Modal de confirmation pour actions destructives (suppression sticker / carnet) */}
      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={confirmAction?.onConfirm || (() => setConfirmAction(null))}
        title={confirmAction?.title || ""}
        message={confirmAction?.message || ""}
        confirmLabel={confirmAction?.confirmLabel || "Confirmer"}
        variant="destructive"
        icon={Trash2}
      />
    </div>
  );
}

// ── HTML Export — reproduit fidèlement le carnet visuel avec blocs positionnés ──

function escapeHtml(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

function getIconSVG(name, size, color) {
  try {
    const Icon = ICON_MAP[name];
    if (!Icon) return "";
    const div = document.createElement("div");
    const root = createRoot(div);
    flushSync(() => { root.render(<Icon size={size} color={color} strokeWidth={1.5} />); });
    const svg = div.innerHTML;
    root.unmount();
    return svg;
  } catch { return ""; }
}

function renderBlockContentHTML(block, data, theme) {
  const ts = `color:${theme.textColor};font-family:${theme.font};`;
  switch (block.type) {
    case "title":
      return `<h2 style="font-size:28px;font-weight:700;text-align:center;color:${theme.titleColor};font-family:${theme.titleFont};margin:0;">${escapeHtml(data.titre)}</h2>`;
    case "author":
      return `<p style="font-size:16px;text-align:center;opacity:0.7;${ts}margin:0;">${escapeHtml(data.auteur)}</p>`;
    case "meta":
      return `<div style="background:${theme.cardBg};border-left:3px solid ${theme.accent};border-radius:6px;padding:8px 12px;"><p style="font-size:9px;text-transform:uppercase;color:${theme.accent};margin:0 0 4px;">${block.label}</p><p style="font-size:14px;${ts}margin:0;">${escapeHtml(data[block.key])}</p></div>`;
    case "stars":
      return `<div style="text-align:center;font-size:18px;">${"★".repeat(data[block.key] || 0)}${"☆".repeat(5 - (data[block.key] || 0))}</div>`;
    case "resume":
      return `<div><p style="font-size:12px;text-transform:uppercase;color:${theme.accent};font-family:${theme.titleFont};margin:0 0 8px;">📋 Résumé global</p><div style="background:${theme.cardBg};border-left:3px solid ${theme.accent};border-radius:6px;padding:10px 14px;font-size:14px;${ts}line-height:1.7;">${escapeHtml(data.resume)}</div></div>`;
    case "events":
      return renderEventsHTML(data, theme);
    case "character":
      return renderCharacterHTML(data, theme, block.idx);
    case "axis":
      return renderAxisHTML(data, theme, block.idx);
    case "citation":
      return renderCitationHTML(data, theme, block.idx);
    case "bilan":
      return `<div style="background:${theme.cardBg};border-left:3px solid ${theme.accent};border-radius:6px;padding:8px 12px;"><p style="font-size:10px;text-transform:uppercase;color:${theme.accent};margin:0 0 4px;">${block.label}</p><p style="font-size:13px;${ts}line-height:1.6;margin:0;">${escapeHtml(data[block.key])}</p></div>`;
    default:
      return "";
  }
}

function renderEventsHTML(data, theme) {
  const events = data.events || [];
  const isTimeline = data.eventsView === "timeline";
  const lineStyle = data.lineStyle || "feutre";
  const lineWidth = lineStyle === "feutre" ? 5 : 2;
  const lineBorder = lineStyle === "feutre" ? "dashed" : "solid";

  if (isTimeline) {
    return `<div style="border-left:${lineWidth}px ${lineBorder} ${theme.accent};padding-left:20px;margin-left:14px;">
      ${events.map((ev, i) => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;position:relative;">
        <div style="position:absolute;left:-30px;width:28px;height:28px;border-radius:50%;background:${theme.accent};color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;font-family:${theme.titleFont};border:2px solid ${theme.pageBg};z-index:1;">${i + 1}</div>
        <div style="flex:1;background:${theme.cardBg};border:1px dashed ${theme.borderColor}66;border-radius:6px;padding:6px 12px;font-size:13px;color:${theme.textColor};font-family:${theme.font};">${escapeHtml(ev)}</div>
      </div>`).join("")}
    </div>`;
  }

  return `<div>${events.map((ev, i) => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
    <div style="width:28px;height:28px;border-radius:50%;background:${theme.accent};color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:bold;font-family:${theme.titleFont};">${i + 1}</div>
    <div style="flex:1;background:${theme.cardBg};border:1px dashed ${theme.borderColor}66;border-radius:6px;padding:6px 12px;font-size:13px;color:${theme.textColor};font-family:${theme.font};">${escapeHtml(ev)}</div>
  </div>`).join("")}</div>`;
}

function renderCharacterHTML(data, theme, idx) {
  const c = (data.personnages || [])[idx] || {};
  return `<div style="background:#fff;padding:8px 8px 16px;box-shadow:0 2px 8px rgba(0,0,0,0.1);border:1px solid ${theme.borderColor}88;border-radius:2px;">
    <div style="background:${theme.accent}15;height:64px;display:flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:8px;">${["🎭", "👑", "💔", "🌸"][idx] || "👤"}</div>
    <p style="font-size:14px;font-weight:700;text-align:center;color:${theme.titleColor};font-family:${theme.titleFont};margin:0;">${escapeHtml(c.nom)}</p>
    <p style="font-size:11px;text-align:center;color:${theme.textColor};opacity:0.6;font-family:${theme.font};margin:2px 0;">${escapeHtml(c.role)}</p>
    <p style="font-size:11px;color:${theme.textColor};font-family:${theme.font};margin:4px 0 0;">${escapeHtml(c.desc)}</p>
  </div>`;
}

function renderAxisHTML(data, theme, idx) {
  const a = (data.axes || [])[idx] || {};
  return `<div style="background:${theme.cardBg};border:1.5px solid ${theme.borderColor}66;border-left:4px solid ${theme.accent};border-radius:6px;padding:12px;position:relative;">
    <span style="position:absolute;top:-10px;left:12px;background:${theme.accent};color:#fff;padding:2px 8px;border-radius:12px;font-size:10px;font-weight:bold;font-family:${theme.titleFont};">Axe ${idx + 1}</span>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px;">
      <div><p style="font-size:8px;text-transform:uppercase;color:${theme.accent};margin:0 0 2px;">Thème / Axe</p><p style="font-size:12px;color:${theme.textColor};font-family:${theme.font};margin:0;">${escapeHtml(a.axe)}</p></div>
      <div><p style="font-size:8px;text-transform:uppercase;color:${theme.accent};margin:0 0 2px;">Idée principale</p><p style="font-size:12px;color:${theme.textColor};font-family:${theme.font};margin:0;">${escapeHtml(a.idee)}</p></div>
      <div><p style="font-size:8px;text-transform:uppercase;color:${theme.accent};margin:0 0 2px;">Exemple du texte</p><p style="font-size:12px;color:${theme.textColor};font-family:${theme.font};margin:0;">${escapeHtml(a.exemple)}</p></div>
    </div>
  </div>`;
}

function renderCitationHTML(data, theme, idx) {
  const c = (data.citations || [])[idx] || {};
  return `<div style="background:${theme.cardBg};border:1.5px solid ${theme.borderColor}66;border-left:4px solid ${theme.accent};border-radius:6px;padding:12px;position:relative;">
    <span style="position:absolute;top:-12px;left:-4px;font-size:24px;color:${theme.accent};opacity:0.4;">❝</span>
    <p style="font-size:13px;font-style:italic;color:${theme.textColor};font-family:${theme.font};margin:0 0 8px;padding-left:12px;">${escapeHtml(c.citation)}</p>
    <div style="display:flex;gap:12px;border-top:1px dashed ${theme.borderColor}44;padding-top:8px;">
      <div style="flex:1;"><p style="font-size:8px;text-transform:uppercase;color:${theme.accent};margin:0 0 2px;">Page / Ligne</p><p style="font-size:11px;color:${theme.textColor};font-family:${theme.font};margin:0;">${escapeHtml(c.page)}</p></div>
      <div style="flex:2;"><p style="font-size:8px;text-transform:uppercase;color:${theme.accent};margin:0 0 2px;">Explication / Analyse</p><p style="font-size:11px;color:${theme.textColor};font-family:${theme.font};margin:0;">${escapeHtml(c.analyse)}</p></div>
    </div>
  </div>`;
}

function renderStickersHTML(stickers, theme) {
  return (stickers || []).map(s => {
    const rot = s.rotation || 0;
    const transform = rot ? `transform:rotate(${rot}deg);` : "";
    if (s.isCitation) {
      const c = s.citation || {};
      const color = c.color || theme.accent;
      return `<div style="position:absolute;left:${s.x}px;top:${s.y}px;${transform}z-index:30;width:${s.size}px;">
        <div style="background:#fff;border:2px solid ${color};border-left:4px solid ${color};border-radius:8px;padding:12px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          <div style="display:flex;align-items:center;gap:4px;margin-bottom:6px;"><span style="font-size:9px;font-weight:bold;text-transform:uppercase;color:${color};">Citation · ${escapeHtml(c.page || "")}</span></div>
          <p style="font-size:12px;font-style:italic;color:#333;line-height:1.5;font-family:Georgia,serif;margin:0;">${escapeHtml(c.text || "")}</p>
          ${c.analysis ? `<div style="margin-top:8px;padding-top:8px;border-top:1px dashed ${color}66;"><p style="font-size:8px;font-weight:bold;text-transform:uppercase;color:${color};margin:0 0 4px;">Mon analyse</p><p style="font-size:11px;color:#555;line-height:1.4;margin:0;">${escapeHtml(c.analysis)}</p></div>` : ""}
        </div>
      </div>`;
    }
    if (s.isImage) {
      const fs = s.frameShape && s.frameShape !== "none" ? s.frameShape : null;
      if (fs === "polaroid") {
        return `<div style="position:absolute;left:${s.x}px;top:${s.y}px;${transform}z-index:30;background:#fff;padding:6px 6px 20px;box-shadow:0 2px 8px rgba(0,0,0,0.15);"><img src="${s.url}" style="width:${s.size}px;display:block;" /></div>`;
      }
      const clipPath = fs ? CLIP_PATHS[fs] : null;
      return `<div style="position:absolute;left:${s.x}px;top:${s.y}px;${transform}z-index:30;"><img src="${s.url}" style="width:${s.size}px;border-radius:${fs ? 0 : 6}px;${clipPath ? `clip-path:${clipPath};-webkit-clip-path:${clipPath};` : ""}" /></div>`;
    }
    if (s.isIcon) return `<div style="position:absolute;left:${s.x}px;top:${s.y}px;${transform}z-index:30;">${getIconSVG(s.iconName, s.size, s.color || theme.accent)}</div>`;
    return `<div style="position:absolute;left:${s.x}px;top:${s.y}px;font-size:${s.size}px;${transform}z-index:30;">${s.emoji}</div>`;
  }).join("");
}

function renderPageHTML(pageIdx, pageData, theme, blocks, stickers) {
  const label = PAGE_LABELS[pageIdx];
  const blocksHTML = (blocks || []).map(block => {
    const rot = block.rotation || 0;
    return `<div style="position:absolute;left:${block.x}px;top:${block.y}px;width:${block.w}px;min-height:${block.h}px;${rot ? `transform:rotate(${rot}deg);` : ""}">${renderBlockContentHTML(block, pageData, theme)}</div>`;
  }).join("");

  return `<div style="position:relative;width:${CANVAS_W + 64}px;min-height:560px;padding:32px;background:${theme.pageBg};background-image:${theme.paperTexture};border:1px solid ${theme.borderColor}55;border-radius:2px;font-family:${theme.font};box-shadow:0 10px 30px -8px rgba(0,0,0,0.15);margin:0 auto 24px;page-break-inside:avoid;">
    <div style="position:absolute;top:-12px;left:24px;background:${theme.accent};color:#fff;padding:2px 12px;font-size:11px;font-weight:bold;font-family:${theme.titleFont};border-radius:0 0 6px 6px;">Page ${pageIdx + 1} — ${label}</div>
    <div style="position:relative;width:${CANVAS_W}px;">${blocksHTML}</div>
    ${renderStickersHTML(stickers, theme)}
  </div>`;
}

function buildExportHTML(book, pages, theme, blockLayouts, stickersList) {
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const pagesHTML = pages.map((p, i) => renderPageHTML(i, p, theme, blockLayouts[i], stickersList[i])).join("");

  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Carnet de Lecture — ${escapeHtml(book?.title || "Œuvre")}</title>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Chelsea+Market&family=Dancing+Script:wght@500;600;700&family=Patrick+Hand&family=Playfair+Display:wght@500;600;700;800&family=Poppins:wght@300;400;500;600;700&family=Fredoka:wght@500;600;700&display=swap" rel="stylesheet">
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { background:#F8F5F0; padding:32px; font-family:Georgia,sans-serif; }
.header { max-width:${CANVAS_W + 64}px; margin:0 auto 32px; text-align:center; }
.header h1 { font-size:26px; font-weight:800; color:${theme.accent}; font-family:${theme.titleFont}; }
.header p { font-size:13px; color:#5B6470; margin-top:4px; }
@media print { body { background:white; padding:0; } }
</style></head><body>
<div class="header">
  <h1>📖 Carnet de Lecture — ${escapeHtml(book?.title || "Œuvre")}</h1>
  <p>${escapeHtml(book?.author || "")} · ${today}</p>
</div>
${pagesHTML}
</body></html>`;
}