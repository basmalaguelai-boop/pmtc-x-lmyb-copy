import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, FileUp, Loader2, Lock, Play, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getChapters, SUBJECT_INFO, SUBJECT_ORDER } from "@/lib/gameCatalog";
import { GAMES } from "@/lib/gamesCatalog";
import { stashGameSession } from "@/lib/gameContent";

// Espace « Jeux » : deux sources de contenu (chapitres du référentiel ou cours
// déposé), puis le choix du jeu. Les matières sont strictement séparées : les
// chapitres affichés viennent uniquement de la matière sélectionnée.
export default function GamesHub({ level }) {
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [mode, setMode] = useState("chapters");
  const [subject, setSubject] = useState("maths");
  const [chapterTitle, setChapterTitle] = useState("");
  const [fileUri, setFileUri] = useState("");
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const chapters = useMemo(() => {
    const lang = subject === "langues" ? "english" : null;
    const sub = subject === "physique" ? "physique" : null;
    return getChapters(subject, lang, sub, level);
  }, [subject, level]);

  const ready = mode === "chapters" ? Boolean(chapterTitle) : Boolean(fileUri || text.trim());

  function switchSubject(key) {
    setSubject(key);
    setChapterTitle("");
    setError("");
  }

  async function onFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      setFileUri(res.file_uri);
      setFileName(file.name);
    } catch {
      setError("L'envoi du fichier a échoué. Réessaie avec un fichier plus léger.");
    } finally {
      setUploading(false);
    }
  }

  function launch(game) {
    if (!game.ready) return;
    if (!ready) {
      setError(
        mode === "chapters"
          ? "Choisis d'abord un chapitre."
          : "Dépose un fichier ou colle ton cours pour générer les défis.",
      );
      return;
    }
    const source =
      mode === "chapters"
        ? {
            subject: SUBJECT_INFO[subject]?.label || subject,
            level,
            chapter: chapterTitle,
            label: chapterTitle,
          }
        : {
            subject: subject ? SUBJECT_INFO[subject]?.label || subject : "",
            level,
            text: text.trim(),
            file_uri: fileUri,
            label: fileName || "Mon cours",
          };
    const id = stashGameSession(source);
    navigate(`${game.route}?s=${id}`);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-pink-100 p-4">
        <p className="font-heading text-[15px] font-bold text-pink-950">Jeux</p>
        <p className="text-[11px] text-pink-900/55 mt-0.5">
          Choisis ton contenu, puis ton jeu. Chaque bonne réponse fait avancer ta mascotte.
        </p>
      </div>

      {/* Deux sources de contenu */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMode("chapters")}
          className={`text-left rounded-2xl border p-4 transition ${
            mode === "chapters"
              ? "bg-violet-50 border-violet-300 shadow-sm"
              : "bg-white border-pink-100 hover:border-violet-200"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-pink-950">
            <BookOpen className="w-4 h-4 text-violet-500" /> Chapitres du programme
          </span>
          <p className="text-[11px] text-pink-900/55 mt-1">
            Contenus déjà organisés par matière et par chapitre.
          </p>
        </button>
        <button
          type="button"
          onClick={() => setMode("doc")}
          className={`text-left rounded-2xl border p-4 transition ${
            mode === "doc"
              ? "bg-violet-50 border-violet-300 shadow-sm"
              : "bg-white border-pink-100 hover:border-violet-200"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-pink-950">
            <Sparkles className="w-4 h-4 text-violet-500" /> Mon cours
          </span>
          <p className="text-[11px] text-pink-900/55 mt-1">
            Dépose un document : les défis sont générés à partir de tes supports.
          </p>
        </button>
      </div>

      {/* Source : chapitres */}
      {mode === "chapters" ? (
        <div className="rounded-2xl bg-white border border-pink-100 p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {SUBJECT_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => switchSubject(key)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  subject === key
                    ? "bg-violet-500 border-violet-500 text-white"
                    : "bg-white border-pink-100 text-pink-900/70 hover:border-violet-200"
                }`}
              >
                {SUBJECT_INFO[key]?.emoji} {SUBJECT_INFO[key]?.label}
              </button>
            ))}
          </div>

          {chapters.length === 0 ? (
            <p className="text-[11px] italic text-pink-900/45">
              Aucun chapitre pour cette matière à ce niveau.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto merci-scroll -mx-1 px-1 space-y-1">
              {chapters.map((ch) => (
                <button
                  key={`${ch.id}-${ch.title}`}
                  type="button"
                  onClick={() => {
                    setChapterTitle(ch.title);
                    setError("");
                  }}
                  className={`w-full text-left rounded-xl border px-2.5 py-1.5 text-[12px] transition ${
                    chapterTitle === ch.title
                      ? "bg-violet-50 border-violet-300 font-bold text-pink-950"
                      : "bg-white border-pink-100 text-pink-900/70 hover:border-violet-200"
                  }`}
                >
                  {ch.emoji ? `${ch.emoji} ` : ""}
                  {ch.title}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-pink-100 p-4 space-y-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full rounded-xl border border-dashed border-violet-200 bg-violet-50/50 px-3 py-4 text-center hover:border-violet-300"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin mx-auto text-violet-500" />
            ) : (
              <FileUp className="w-4 h-4 mx-auto text-violet-500" />
            )}
            <p className="mt-1 text-[12px] font-bold text-pink-950">
              {fileName || "Déposer un cours (PDF, photo, Word)"}
            </p>
            <p className="text-[10px] text-pink-900/45 mt-0.5">Ton fichier reste privé (stored privately).</p>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.txt"
            onChange={onFile}
            className="hidden"
          />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-pink-900/40 mb-1">
              ou colle ton cours
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Colle ici le texte de ta leçon, tes notes ou ton énoncé…"
              className="w-full rounded-xl border border-pink-100 px-2.5 py-2 text-[12px] text-pink-950 placeholder:text-pink-900/30 focus:outline-none focus:border-violet-300"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SUBJECT_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSubject(key)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                  subject === key
                    ? "bg-violet-500 border-violet-500 text-white"
                    : "bg-white border-pink-100 text-pink-900/70 hover:border-violet-200"
                }`}
              >
                {SUBJECT_INFO[key]?.emoji} {SUBJECT_INFO[key]?.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && <p className="text-[11px] font-bold text-rose-600 px-1">{error}</p>}

      {/* Choix du jeu */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            disabled={!game.ready}
            onClick={() => launch(game)}
            className={`text-left rounded-2xl border p-4 transition ${
              game.ready
                ? "bg-white border-pink-100 hover:shadow-md hover:-translate-y-0.5"
                : "bg-white/60 border-pink-100 opacity-70 cursor-not-allowed"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[16px] shrink-0"
                style={{ background: `${game.color}33` }}
              >
                {game.emoji}
              </span>
              <div className="min-w-0">
                <p className="font-heading font-bold text-[13px] text-pink-950 leading-tight">{game.title}</p>
                <p className="text-[11px] text-pink-900/55 mt-0.5 leading-snug">{game.subtitle}</p>
                {game.ready ? (
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] font-bold uppercase tracking-wide text-violet-700 bg-violet-50 border border-violet-100 px-1.5 py-0.5 rounded-full">
                    <Play className="w-2.5 h-2.5" /> Jouer
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 mt-1.5 text-[9px] font-bold uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded-full">
                    <Lock className="w-2.5 h-2.5" /> Bientôt
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}