// QuickAddTask — ajout de devoirs en mode "brain dump".
// 3 modes : Texte libre, Photo du cahier de textes, Dictée vocale.
// L'IA classe chaque phrase en title/subject/due_date/priority/duration.
// Preview éditable → bulkCreate. Conçu pour les ados : zéro formulaire long.

import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Sparkles, Camera, Mic, X, Check, Type, Image as ImageIcon, Trash2, Pencil } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ALL_KNOWN_SUBJECTS } from "@/lib/plannerSubjects";
import VoiceWaveform from "@/components/planner/VoiceWaveform";

const MODES = [
  { id: "text", label: "Texte", icon: Type, color: "#EC4899" },
  { id: "photo", label: "Photo", icon: ImageIcon, color: "#8B5CF6" },
  { id: "voice", label: "Voix", icon: Mic, color: "#14B8A6" },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function defaultDueDate() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export default function QuickAddTask({ onSuccess, level }) {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [preview, setPreview] = useState(null); // array of parsed tasks
  const [importing, setImporting] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [listening, setListening] = useState(false);
  const fileInputRef = useRef(null);
  const recogRef = useRef(null);
  const manualStopRef = useRef(false);

  // Toutes les matières connues (tous niveaux) — pour que "philo", "SES",
  // "spécialités" etc. soient reconnus même si l'élève est en 3ème.
  const subjectList = ALL_KNOWN_SUBJECTS;

  // ── AI classification : natural language → structured tasks ──
  async function classifyText(rawText, isPhoto = false) {
    if (!rawText || !rawText.trim()) return [];
    const today = todayISO();
    const defaultDate = defaultDueDate();
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Tu es un assistant scolaire pour un élève. Aujourd'hui est le ${today}.
${isPhoto
  ? `L'élève a photographié son cahier de textes / agenda. Analyse l'image et extrais TOUS les devoirs visibles.`
  : `L'élève a écrit (ou dicté) en langage naturel tout ce qu'il a à faire. Extrais chaque devoir distinct.`}

Texte de l'élève :
"""
${rawText.slice(0, 4000)}
"""

Pour chaque devoir, extrait :
- title : description courte et claire (max 80 chars), reformule si besoin pour être compréhensible
- subject : la matière parmi EXACTEMENT ces valeurs : ${subjectList.join(", ")}. Si aucune ne correspond, choisis la plus proche.
- due_date : date limite au format YYYY-MM-DD. Règles de résolution des dates relatives :
  * "aujourd'hui" / "ce soir" → ${today}
  * "demain" → +1 jour
  * "après-demain" → +2 jours
  * "lundi/mardi/.../dimanche" → le prochain jour de ce nom (à partir d'aujourd'hui)
  * "vendredi" sans autre précision → ce vendredi
  * "la semaine prochaine" → +7 jours
  * "lundi prochain" → le lundi de la semaine suivante
  * Si aucune date n'est détectable → ${defaultDate}
- priority : "haute" si mention de contrôle/devoir sur table/examen/bac/brevet/évaluation, "moyenne" si devoir maison/exercice/leçon à apprendre, "basse" si lecture/léger
- duration_minutes : estimation en minutes (20 lecture, 30 exercices simples, 45 devoir long, 60 révision contrôle, 90 gros devoir)

Retourne UNIQUEMENT un objet JSON { "tasks": [...] }. Si aucun devoir trouvé, retourne { "tasks": [] }.`,
      response_json_schema: {
        type: "object",
        properties: {
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                subject: { type: "string" },
                due_date: { type: "string" },
                priority: { type: "string" },
                duration_minutes: { type: "number" },
              },
            },
          },
        },
      },
      ...(isPhoto && photoUrl ? { file_urls: [photoUrl] } : {}),
    });
    return result?.tasks || [];
  }

  async function handleParseText() {
    if (!text.trim()) return;
    setParsing(true);
    setPreview(null);
    try {
      const tasks = await classifyText(text, false);
      if (tasks.length === 0) {
        toast.error("Je n'ai pas détecté de devoir. Essaie d'être plus précis 🙂");
      } else {
        setPreview(tasks);
      }
    } catch (e) {
      console.error(e);
      toast.error("Oups, l'analyse a échoué. Réessaie.");
    }
    setParsing(false);
  }

  // ── Photo mode ──
  async function handlePhotoSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setPhotoUrl(null);
    setPreview(null);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setPhotoUrl(file_uri);
      // Auto-classify right after upload
      setParsing(true);
      const tasks = await classifyText("Analyse la photo de mon agenda ci-dessus.", true);
      if (tasks.length === 0) {
        toast.error("Aucun devoir détecté sur la photo. Essaie une photo plus nette.");
      } else {
        setPreview(tasks);
      }
    } catch (err) {
      console.error(err);
      toast.error("Upload ou analyse impossible. Réessaie.");
    }
    setUploading(false);
    setParsing(false);
  }

  // ── Voice mode : SpeechRecognition → fills text ──
  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      recogRef.current?.stop();
    };
  }, []);

  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast.error("La dictée vocale n'est pas supportée sur ce navigateur.");
      return;
    }
    if (listening) {
      manualStopRef.current = true;
      recogRef.current?.stop();
      recogRef.current = null;
      setListening(false);
      return;
    }
    manualStopRef.current = false;
    const r = new SR();
    r.lang = "fr-FR";
    r.continuous = true;
    r.interimResults = false;
    r.onstart = () => setListening(true);
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1];
      if (last && last[0]) {
        setText((prev) => (prev ? prev.replace(/\s+$/, "") + " " : "") + last[0].transcript);
      }
    };
    r.onerror = (ev) => {
      if (ev.error === "no-speech" || ev.error === "aborted") return;
      setListening(false);
      toast.error(ev.error === "not-allowed" ? "Micro bloqué — autorise-le" : "Dictée interrompue");
    };
    r.onend = () => {
      if (!manualStopRef.current && recogRef.current === r) {
        try { r.start(); return; } catch { /* déjà démarré */ }
      }
      setListening(false);
      recogRef.current = null;
    };
    r.start();
    recogRef.current = r;
  }

  // ── Import confirmed tasks ──
  async function handleImport() {
    if (!preview?.length) return;
    setImporting(true);
    try {
      await base44.entities.StudyTask.bulkCreate(
        preview.map((t) => ({ ...t, completed: false }))
      );
      toast.success(`${preview.length} devoir(s) ajouté(s) ! 🎉`);
      setText("");
      setPreview(null);
      setPhotoUrl(null);
      onSuccess();
    } catch (e) {
      console.error(e);
      toast.error("Import impossible. Réessaie.");
    }
    setImporting(false);
  }

  function removeTask(idx) {
    setPreview((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateTask(idx, field, value) {
    setPreview((prev) => prev.map((t, i) => (i === idx ? { ...t, [field]: value } : t)));
  }

  const canParse = mode === "text" ? text.trim() : mode === "photo" ? photoUrl : text.trim();

  return (
    <div className="space-y-4">
      {/* Mode tabs */}
      <div className="flex gap-2">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-2xl border-2 transition-all text-xs font-bold ${
                active ? "text-white shadow-md scale-[1.02]" : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
              style={active ? { background: m.color, borderColor: m.color } : {}}
            >
              <Icon className="w-4 h-4" />
              {m.label}
            </button>
          );
        })}
      </div>

      {/* ── TEXT mode ── */}
      {mode === "text" && (
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ex : « contrôle de maths vendredi, lire chapitre 4 SVT pour lundi, exercices p.72 anglais demain »"
            rows={3}
            className="w-full text-sm px-4 py-3 rounded-xl border-2 border-pink-200 focus:border-pink-400 outline-none bg-white resize-none font-body text-slate-700 placeholder-slate-400"
          />
          <button
            onClick={handleParseText}
            disabled={!text.trim() || parsing}
            className="w-full py-3 rounded-2xl bg-pink-500 hover:bg-pink-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition shadow-md"
          >
            {parsing ? <><Loader2 className="w-4 h-4 animate-spin" /> L'IA lit tout ça…</> : <><Sparkles className="w-4 h-4" /> Classer avec l'IA</>}
          </button>
        </div>
      )}

      {/* ── PHOTO mode ── */}
      {mode === "photo" && (
        <div className="space-y-3">
          <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoSelected} className="hidden" />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || parsing}
            className="w-full flex flex-col items-center gap-3 py-8 rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50 hover:bg-violet-100 transition disabled:opacity-50"
          >
            {uploading || parsing ? (
              <><Loader2 className="w-8 h-8 animate-spin text-violet-500" /><span className="text-sm font-bold text-violet-600">{uploading ? "Upload en cours…" : "L'IA lit ta photo…"}</span></>
            ) : photoUrl ? (
              <><Camera className="w-8 h-8 text-violet-500" /><span className="text-sm font-bold text-violet-600">Photo analysée — refais-en une</span></>
            ) : (
              <><Camera className="w-8 h-8 text-violet-500" /><span className="text-sm font-bold text-violet-600">Prends en photo ton agenda</span><span className="text-xs text-violet-400">L'IA extrait tous les devoirs d'un coup</span></>
            )}
          </button>
        </div>
      )}

      {/* ── VOICE mode ── */}
      {mode === "voice" && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleVoice}
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                listening ? "bg-emerald-500 text-white" : "bg-teal-100 text-teal-600 border-2 border-teal-300"
              }`}
            >
              {listening ? (
                <span className="relative flex items-center justify-center">
                  <motion.span className="absolute w-10 h-10 rounded-full bg-emerald-300" animate={{ scale: [1, 1.6, 1], opacity: [0.5, 0, 0.5] }} transition={{ repeat: Infinity, duration: 1.2 }} />
                  <Mic className="w-5 h-5 relative z-10" />
                </span>
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
            <div className="flex-1">
              <p className="text-sm font-bold text-teal-700">{listening ? "Je t'écoute… parle !" : "Appuie et dicte tes devoirs"}</p>
              <p className="text-xs text-teal-500">Dis tout d'un coup : « contrôle maths vendredi, lire SVT lundi »</p>
            </div>
          </div>
          <VoiceWaveform active={listening} />
          {text && !listening && (
            <p className="text-[11px] text-teal-600 font-body px-1">
              ✓ {text.trim().split(/\s+/).length} mot{text.trim().split(/\s+/).length > 1 ? "s" : ""} capté{text.trim().split(/\s+/).length > 1 ? "s" : ""} — clique sur « Classer »
            </p>
          )}
          <button
            onClick={handleParseText}
            disabled={!text.trim() || parsing}
            className="w-full py-3 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition shadow-md"
          >
            {parsing ? <><Loader2 className="w-4 h-4 animate-spin" /> L'IA lit tout ça…</> : <><Sparkles className="w-4 h-4" /> Classer avec l'IA</>}
          </button>
        </div>
      )}

      {/* ── Preview : editable task cards ── */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 pt-2"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-700">
                {preview.length} devoir{preview.length > 1 ? "s" : ""} détecté{preview.length > 1 ? "s" : ""} ✨
              </p>
              <button onClick={() => { setPreview(null); setText(""); setPhotoUrl(null); }} className="text-xs text-slate-400 hover:text-slate-600 underline">
                Recommencer
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {preview.map((task, i) => (
                <PreviewTaskCard key={i} task={task} index={i} onRemove={removeTask} onUpdate={updateTask} subjectList={subjectList} />
              ))}
            </div>

            {preview.length > 0 && (
              <button
                onClick={handleImport}
                disabled={importing}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition shadow-md"
              >
                {importing ? <><Loader2 className="w-4 h-4 animate-spin" /> Ajout…</> : <><Check className="w-4 h-4" /> Ajouter {preview.length} devoir{preview.length > 1 ? "s" : ""}</>}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Editable preview card ──
function PreviewTaskCard({ task, index, onRemove, onUpdate, subjectList }) {
  const [editing, setEditing] = useState(false);

  const priorityColors = {
    haute: "bg-red-100 text-red-700 border-red-300",
    moyenne: "bg-amber-100 text-amber-700 border-amber-300",
    basse: "bg-emerald-100 text-emerald-700 border-emerald-300",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="rounded-xl bg-white border-2 border-slate-100 hover:border-pink-200 transition p-3"
    >
      {editing ? (
        <div className="space-y-2">
          <input
            value={task.title}
            onChange={(e) => onUpdate(index, "title", e.target.value)}
            className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-pink-400"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={task.subject}
              onChange={(e) => onUpdate(index, "subject", e.target.value)}
              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-pink-400"
            >
              {subjectList.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input
              type="date"
              value={task.due_date}
              onChange={(e) => onUpdate(index, "due_date", e.target.value)}
              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none focus:border-pink-400"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={task.priority}
              onChange={(e) => onUpdate(index, "priority", e.target.value)}
              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none flex-1"
            >
              <option value="haute">🔴 Haute</option>
              <option value="moyenne">🟡 Moyenne</option>
              <option value="basse">🟢 Basse</option>
            </select>
            <input
              type="number"
              value={task.duration_minutes}
              onChange={(e) => onUpdate(index, "duration_minutes", parseInt(e.target.value) || 30)}
              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 outline-none w-20"
            />
          </div>
          <button onClick={() => setEditing(false)} className="text-xs text-pink-500 font-bold hover:underline">
            ✓ Valider
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-700">{task.title}</p>
            <div className="flex gap-1.5 mt-1 flex-wrap">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-bold border border-violet-200">{task.subject}</span>
              <span className="text-[10px] text-slate-500">📅 {task.due_date}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${priorityColors[task.priority] || priorityColors.moyenne}`}>{task.priority}</span>
              <span className="text-[10px] text-slate-400">⏱ {task.duration_minutes} min</span>
            </div>
          </div>
          <button onClick={() => setEditing(true)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-300 hover:text-slate-500 transition shrink-0" title="Modifier">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onRemove(index)} className="p-1 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-400 transition shrink-0" title="Supprimer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </motion.div>
  );
}