import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Save, Link2 } from "lucide-react";
import { toast } from "sonner";

const FIELDS = [
  { key: "instagram_url", label: "Lien Instagram", placeholder: "https://www.instagram.com/..." },
  { key: "tiktok_url", label: "Lien TikTok", placeholder: "https://www.tiktok.com/..." },
];

const EMPTY = { instagram_url: "", tiktok_url: "" };

export default function SocialLinksConfig() {
  const [config, setConfig] = useState(null);
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const recs = await base44.entities.AppConfig.list("-updated_date", 1);
        const rec = recs?.[0];
        if (rec) {
          setRecordId(rec.id);
          setConfig({ ...EMPTY, instagram_url: rec.instagram_url || "", tiktok_url: rec.tiktok_url || "" });
        } else {
          setConfig({ ...EMPTY });
        }
      } catch {
        setConfig({ ...EMPTY });
      }
      setLoading(false);
    })();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (recordId) {
        await base44.entities.AppConfig.update(recordId, config);
      } else {
        const created = await base44.entities.AppConfig.create(config);
        if (created?.id) setRecordId(created.id);
      }
      toast.success("Liens sociaux enregistrés ✅");
      window.dispatchEvent(new Event("appconfig-updated"));
    } catch (err) {
      toast.error("Erreur lors de l'enregistrement : " + (err?.message || "réessaie"));
    }
    setSaving(false);
  }

  if (loading || !config) {
    return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  }

  return (
    <form onSubmit={handleSave} className="p-5 rounded-xl bg-card border border-border space-y-4 max-w-2xl">
      <div className="flex items-center gap-2">
        <Link2 className="w-4 h-4 text-primary" />
        <p className="text-sm font-bold text-foreground">Réseaux sociaux — Footer</p>
      </div>
      <p className="text-xs text-muted-foreground font-body">Renseigne les liens affichés dans le footer. L'icône n'apparaît que si le champ est rempli.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="text-xs font-bold text-foreground mb-1 block">{f.label}</label>
            <Input
              type="url"
              placeholder={f.placeholder}
              value={config[f.key]}
              onChange={(e) => setConfig({ ...config, [f.key]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <Button type="submit" disabled={saving} className="gap-1">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Enregistrer
      </Button>
    </form>
  );
}