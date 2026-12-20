import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, FileText, Image, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CourseUploader({ onCourseReady }) {
  const [pasteText, setPasteText] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function handleFile(selectedFile) {
    setFile(selectedFile);
  }

  async function extractFromFile() {
    if (!file) return;
    setLoading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const extracted = await base44.integrations.Core.InvokeLLM({
        prompt: "Extrais tout le contenu textuel de ce document de cours scolaire. Retourne uniquement le texte brut, sans mise en forme particulière, en conservant la structure logique (titres, paragraphes, formules). Ne commente pas, ne résume pas — retourne le contenu complet.",
        file_urls: [file_url],
      });
      if (!extracted || extracted.trim().length < 20) {
        toast.error("Impossible d'extraire le texte de ce fichier.");
      } else {
        onCourseReady(extracted.trim(), file.name);
      }
    } catch (e) {
      toast.error("Erreur lors de l'analyse du fichier. Essaie le copier-coller.");
    }
    setLoading(false);
  }

  async function handlePaste() {
    if (!pasteText.trim()) {
      toast.error("Colle du texte d'abord !");
      return;
    }
    onCourseReady(pasteText.trim(), "Texte collé");
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-fuchsia-50 border border-violet-100 p-8 text-center mb-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center mx-auto mb-4 text-3xl">
          🧑‍🏫
        </div>
        <h2 className="font-heading font-bold text-xl mb-2">Importe ton cours</h2>
        <p className="text-sm text-muted-foreground">
          Ton tuteur IA va lire ton cours et t'expliquer chaque concept avec des mots simples.
        </p>
      </div>

      <Tabs defaultValue="upload" className="rounded-2xl bg-card border border-border overflow-hidden">
        <TabsList className="w-full rounded-none border-b border-border bg-muted/30 h-12">
          <TabsTrigger value="upload" className="flex-1 gap-2 data-[state=active]:bg-white">
            <FileText className="w-4 h-4" /> PDF / Image
          </TabsTrigger>
          <TabsTrigger value="paste" className="flex-1 gap-2 data-[state=active]:bg-white">
            <Sparkles className="w-4 h-4" /> Copier-coller
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="p-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            className={cn(
              "rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-all",
              dragOver ? "border-violet-400 bg-violet-50" : "border-border hover:border-violet-300 hover:bg-violet-50/40"
            )}
          >
            <label className="cursor-pointer">
              <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">Glisse ton fichier ici ou <span className="text-violet-600">parcourir</span></p>
              <p className="text-xs text-muted-foreground mt-1">PDF, PNG, JPG, PPTX</p>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg,.pptx"
                onChange={(e) => handleFile(e.target.files[0])}
              />
            </label>
          </div>

          {file && (
            <div className="mt-4 flex items-center justify-between p-3 rounded-xl bg-violet-50 border border-violet-200">
              <div className="flex items-center gap-2 text-sm font-medium text-violet-800">
                <FileText className="w-4 h-4" />
                {file.name}
              </div>
              <Button onClick={extractFromFile} disabled={loading} size="sm" className="gap-2 bg-violet-600 hover:bg-violet-700">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Analyser
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="paste" className="p-6">
          <Textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Colle ici ton cours, tes notes, un résumé Wikipedia... Ton tuteur s'occupe du reste !"
            rows={8}
            className="text-sm bg-background resize-none mb-4"
          />
          <Button onClick={handlePaste} disabled={!pasteText.trim()} className="w-full gap-2 bg-gradient-to-r from-violet-500 to-fuchsia-600 hover:from-violet-600 hover:to-fuchsia-700">
            <Sparkles className="w-4 h-4" />
            Démarrer la session avec ce texte
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}