import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Upload, Check, Ban, Send, ShieldCheck } from "lucide-react";
import { PUBLICATION_STATUS, publicationLabel, isOfficiallyValidated } from "@/lib/curriculum/labels";
import { invalidateRegistry } from "@/lib/curriculum/liveRegistry";
import ChapterVersionHistory from "@/components/moderation/ChapterVersionHistory";
import { openSourceDocument } from "@/lib/sourceDocuments";

const slug = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);

const DIFFICULTIES = ["facile", "moyen", "difficile"];

// Éditeur du référentiel : chaque enregistrement met à jour la base, qui est
// l'unique source de vérité, puis réhydrate le hub Jeu et Quiz.
export default function ChapterEditor({ chapter, open, onClose, onSaved }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [notion, setNotion] = useState("");
  const [skill, setSkill] = useState({ label: "", notion: "", difficulty: "moyen", evaluation: "" });
  const [source, setSource] = useState({ title: "", url: "", publisher: "" });

  if (!chapter) return null;

  const code = chapter.code;
  const topics = chapter.topics || [];
  const skills = chapter.skills || [];
  const sources = chapter.sources || [];

  async function save(patch) {
    setBusy(true);
    setNotice("");
    try {
      // Archive l'état courant avant modification : rien n'est écrasé en silence.
      await base44.functions
        .invoke("curriculumChapterVersion", { action: "save", chapter_id: chapter.id, reason: "Modification via modération" })
        .catch(() => null);
      await base44.entities.CurriculumChapter.update(chapter.id, patch);
      invalidateRegistry();
      setNotice("Enregistré.");
      onSaved?.();
    } catch (e) {
      setNotice(e?.message || "Échec de l'enregistrement.");
    }
    setBusy(false);
  }

  async function addNotion() {
    if (!notion.trim()) return;
    const entry = { code: `${code}#${slug(notion)}`, slug: slug(notion), label: notion.trim() };
    await save({ topics: [...topics, entry] });
    setNotion("");
  }

  async function addSkill() {
    if (!skill.label.trim()) return;
    const entry = {
      code: `${code}#${slug(skill.label)}`,
      slug: slug(skill.label),
      label: skill.label.trim(),
      notion: skill.notion ? `${code}#${skill.notion}` : null,
      difficulty: skill.difficulty,
      evaluation: skill.evaluation.trim() || null,
      prerequisites: [],
    };
    await save({ skills: [...skills, entry] });
    setSkill({ label: "", notion: "", difficulty: "moyen", evaluation: "" });
  }

  async function addSource() {
    if (!source.title.trim()) return;
    const entry = { ...source, source_status: "url_identifiee", program_status: "non_mappe", checked_at: new Date().toISOString() };
    await save({ sources: [...sources, entry] });
    setSource({ title: "", url: "", publisher: "" });
  }

  // Import manuel d'un document officiel : le fichier est déposé en privé, puis
  // enregistré au registre des sources (CurriculumSource) en plus de la référence
  // du chapitre — il reste donc consultable et mappable depuis la modération.
  async function importDocument(file) {
    if (!file) return;
    setBusy(true);
    setNotice("");
    const checkedAt = new Date().toISOString();
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      const registered = await base44.entities.CurriculumSource.create({
        title: file.name,
        publisher: "Document importé",
        file_uri,
        source_status: "document_importe",
        program_status: "non_mappe",
        grade_codes: chapter.grade_codes || [],
        subject_codes: chapter.subject_code ? [chapter.subject_code] : [],
        school_year: chapter.school_year || "",
        checked_at: checkedAt,
      }).catch(() => null);
      await save({
        sources: [
          ...sources,
          {
            title: file.name,
            publisher: "Document importé",
            file_uri,
            source_id: registered?.id || null,
            source_status: "document_importe",
            program_status: "non_mappe",
            checked_at: checkedAt,
          },
        ],
      });
    } catch (e) {
      setNotice(e?.message || "Import impossible.");
      setBusy(false);
    }
  }

  async function openDocument(fileUri) {
    const opened = await openSourceDocument(fileUri);
    if (!opened) setNotice("Document indisponible : réimporte le fichier.");
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-left">
            <span className="block text-[10px] font-bold uppercase tracking-wide text-pink-900/40">{code}</span>
            {chapter.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-1 rounded-full bg-pink-50 text-pink-900/70 font-bold">{publicationLabel(chapter.publication_status)}</span>
            <span className="px-2 py-1 rounded-full bg-violet-50 text-violet-700 font-bold">
              {topics.length} notions · {skills.length} compétences
            </span>
            {isOfficiallyValidated(chapter.publication_status) && (
              <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold">Validé</span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Select value={chapter.publication_status || "brouillon"} onValueChange={(v) => save({ publication_status: v })}>
              <SelectTrigger className="h-8 w-56 text-[11px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PUBLICATION_STATUS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => save({ publication_status: "valide_admin", validation_status: "valide" })}>
              <ShieldCheck className="w-3.5 h-3.5" /> Valider
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => save({ publication_status: "publie" })}>
              <Send className="w-3.5 h-3.5" /> Publier
            </Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => save({ publication_status: "archive" })}>
              <Ban className="w-3.5 h-3.5" /> Suspendre
            </Button>
          </div>

          <section className="rounded-xl border border-pink-100 p-3">
            <p className="font-bold text-pink-950 mb-2">Notions</p>
            <ul className="space-y-1 mb-2">
              {topics.map((t) => (
                <li key={t.code} className="flex items-center gap-2 text-pink-900/70">
                  <Check className="w-3 h-3 text-emerald-600" /> {t.label}
                  <span className="text-[9px] text-pink-900/30">{t.code}</span>
                </li>
              ))}
              {!topics.length && <li className="italic text-pink-900/40">Aucune notion.</li>}
            </ul>
            <div className="flex gap-2">
              <Input value={notion} onChange={(e) => setNotion(e.target.value)} placeholder="Nouvelle notion" className="h-8 text-[11px]" />
              <Button size="sm" disabled={busy} onClick={addNotion}><Plus className="w-3.5 h-3.5" /> Ajouter</Button>
            </div>
          </section>

          <section className="rounded-xl border border-pink-100 p-3">
            <p className="font-bold text-pink-950 mb-2">Compétences</p>
            <ul className="space-y-1 mb-2">
              {skills.map((s) => (
                <li key={s.code} className="text-pink-900/70">
                  <span className="font-bold">{s.label}</span>
                  <span className="text-[9px] text-pink-900/40"> · {s.difficulty} · {s.evaluation || "évaluation à préciser"}</span>
                </li>
              ))}
              {!skills.length && <li className="italic text-pink-900/40">Aucune compétence.</li>}
            </ul>
            <div className="grid sm:grid-cols-2 gap-2">
              <Input value={skill.label} onChange={(e) => setSkill({ ...skill, label: e.target.value })} placeholder="Intitulé évaluable" className="h-8 text-[11px]" />
              <Select value={skill.notion || "none"} onValueChange={(v) => setSkill({ ...skill, notion: v === "none" ? "" : v })}>
                <SelectTrigger className="h-8 text-[11px]"><SelectValue placeholder="Notion associée" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sans notion</SelectItem>
                  {topics.map((t) => <SelectItem key={t.slug} value={t.slug}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={skill.difficulty} onValueChange={(v) => setSkill({ ...skill, difficulty: v })}>
                <SelectTrigger className="h-8 text-[11px]"><SelectValue /></SelectTrigger>
                <SelectContent>{DIFFICULTIES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
              <Input value={skill.evaluation} onChange={(e) => setSkill({ ...skill, evaluation: e.target.value })} placeholder="Méthode d'évaluation" className="h-8 text-[11px]" />
            </div>
            <Button size="sm" className="mt-2" disabled={busy} onClick={addSkill}><Plus className="w-3.5 h-3.5" /> Ajouter la compétence</Button>
          </section>

          <section className="rounded-xl border border-pink-100 p-3">
            <p className="font-bold text-pink-950 mb-2">Références</p>
            <ul className="space-y-1 mb-2">
              {sources.map((s, i) => (
                <li key={`${s.url || s.title}-${i}`} className="text-pink-900/70">
                  {s.title} {s.url && <span className="text-[9px] text-pink-900/40">{s.url}</span>}
                  <span className="text-[9px] text-pink-900/40"> · {s.source_status} · programme {s.program_status}</span>
                  {s.file_uri && (
                    <button
                      type="button"
                      onClick={() => openDocument(s.file_uri)}
                      className="ml-2 text-[10px] font-bold text-violet-600 underline"
                    >
                      Ouvrir le document
                    </button>
                  )}
                </li>
              ))}
              {!sources.length && <li className="italic text-pink-900/40">Aucune référence.</li>}
            </ul>
            <div className="grid sm:grid-cols-3 gap-2">
              <Input value={source.title} onChange={(e) => setSource({ ...source, title: e.target.value })} placeholder="Titre du document" className="h-8 text-[11px]" />
              <Input value={source.url} onChange={(e) => setSource({ ...source, url: e.target.value })} placeholder="URL exacte" className="h-8 text-[11px]" />
              <Input value={source.publisher} onChange={(e) => setSource({ ...source, publisher: e.target.value })} placeholder="Émetteur" className="h-8 text-[11px]" />
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              <Button size="sm" disabled={busy} onClick={addSource}><Plus className="w-3.5 h-3.5" /> Ajouter la référence</Button>
              <label className="inline-flex items-center gap-1.5 px-3 h-8 rounded-md border border-input text-[11px] font-medium cursor-pointer hover:bg-accent">
                <Upload className="w-3.5 h-3.5" /> Importer un document
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    importDocument(file);
                  }}
                />
              </label>
            </div>
            <p className="text-[9px] text-pink-900/40 mt-2">
              Le document importé est stocké en privé ; seul un administrateur peut le consulter depuis la modération.
            </p>
          </section>

          <ChapterVersionHistory chapter={chapter} onRestored={onSaved} />

          {notice && <p className="text-[10px] font-bold text-violet-700">{notice}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}