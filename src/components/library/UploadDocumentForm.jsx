import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import LevelSubjectPicker from "@/components/ui/LevelSubjectPicker";

export default function UploadDocumentForm({ onSuccess }) {
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");
  const [subject, setSubject] = useState("");
  const [chapter, setChapter] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title || !level || !subject || !chapter) {
      toast.error("Remplis tous les champs obligatoires");
      return;
    }
    setSubmitting(true);

    let file_url = "";
    if (file) {
      const result = await base44.integrations.Core.UploadFile({ file });
      file_url = result.file_url;
    }

    const me = await base44.auth.me().catch(() => null);

    await base44.entities.Document.create({
      title,
      level,
      subject,
      chapter,
      description,
      file_url,
      status: "pending",
      moderation_status: "en_attente",
      submitted_by_email: me?.email || "",
      submitted_by_name: me?.full_name || "",
      versions: [{ date: new Date().toISOString(), action: "soumission", by: me?.email || "" }],
    });

    toast.success("Document soumis ! Il sera visible après validation.");
    onSuccess();
    setSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Titre *</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Fiche résumé — Pythagore" />
      </div>

      <LevelSubjectPicker
        level={level} setLevel={setLevel}
        subject={subject} setSubject={setSubject}
        chapter={chapter} setChapter={setChapter}
      />

      <div>
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Courte description du document..." rows={3} />
      </div>

      <div>
        <Label>Fichier PDF</Label>
        <div className="mt-1.5">
          <label className="flex items-center justify-center gap-2 px-4 py-8 rounded-xl border-2 border-dashed border-border hover:border-primary/40 bg-muted/30 cursor-pointer transition-colors">
            <Upload className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              {file ? file.name : "Clique pour sélectionner un fichier"}
            </span>
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
          </label>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
        Soumettre le document
      </Button>
    </form>
  );
}