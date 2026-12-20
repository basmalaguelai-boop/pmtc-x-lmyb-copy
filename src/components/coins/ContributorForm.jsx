import { useState } from "react";
import { motion } from "framer-motion";
import { Upload, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const AVATAR_ICONS = ["🌟", "🎓", "⚙️", "📚", "💡", "🧠", "❤️", "🤝", "🎯", "✨", "🚀", "🎨", "🏆", "🔬", "📝", "🌱"];

export default function ContributorForm({ onAdd, onCancel }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [avatarType, setAvatarType] = useState("emoji");
  const [emoji, setEmoji] = useState("🌟");
  const [photoUrl, setPhotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setPhotoUrl(file_url);
    } catch { /* let it bubble */ }
    setUploading(false);
  }

  function handleSubmit() {
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      role: role.trim() || "Contributeur",
      avatar: avatarType === "emoji" ? emoji : photoUrl,
      avatarType,
    });
  }

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
      <div className="p-4 space-y-3 bg-muted/30 border-t border-border">
        <div className="grid grid-cols-2 gap-2">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Nom *" className="px-3 py-2 rounded-xl text-sm bg-background border border-border outline-none focus:border-primary" />
          <input value={role} onChange={e => setRole(e.target.value)} placeholder="Rôle / Description" className="px-3 py-2 rounded-xl text-sm bg-background border border-border outline-none focus:border-primary" />
        </div>

        <div className="flex gap-1">
          <button onClick={() => setAvatarType("emoji")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${avatarType === "emoji" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>Icône</button>
          <button onClick={() => setAvatarType("photo")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${avatarType === "photo" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>Photo</button>
        </div>

        {avatarType === "emoji" ? (
          <div className="flex flex-wrap gap-1.5">
            {AVATAR_ICONS.map(ic => (
              <button key={ic} onClick={() => setEmoji(ic)} className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition ${emoji === ic ? "bg-amber-200 ring-2 ring-amber-400" : "bg-muted hover:bg-muted/70"}`}>{ic}</button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-background border border-border text-xs font-bold cursor-pointer hover:bg-muted transition">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {photoUrl ? "Photo téléversée ✓" : "Téléverser une photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
            {photoUrl && <img src={photoUrl} alt="Aperçu" className="w-10 h-10 rounded-full object-cover" />}
          </div>
        )}

        <div className="flex gap-2">
          <button onClick={handleSubmit} disabled={!name.trim() || (avatarType === "photo" && !photoUrl)} className="flex-1 px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold transition hover:bg-amber-600 disabled:opacity-40">
            Ajouter
          </button>
          <button onClick={onCancel} className="px-3 py-2 rounded-xl bg-muted text-muted-foreground text-xs font-bold hover:bg-muted/70 transition">
            Annuler
          </button>
        </div>
      </div>
    </motion.div>
  );
}