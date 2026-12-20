import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

// Section "À Propos de l'Équipe" — 3 cartes fondatrices.
// Les rôles et bios sont traduits via le contexte de langue.
const TEAM = [
  { name: "Toi", roleKey: "team.m1.role", bioKey: "team.m1.bio", photo: "", accent: "#6366F1" },
  { name: "Mayssa'a", roleKey: "team.m2.role", bioKey: "team.m2.bio", photo: "", accent: "#EC4899" },
  { name: "Dana", roleKey: "team.m3.role", bioKey: "team.m3.bio", photo: "", accent: "#F59E0B" },
];

function initials(name) {
  return name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function TeamCard({ member, index, t }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="bg-white/80 backdrop-blur border border-slate-200 rounded-2xl p-6 text-center hover:shadow-lg transition-all"
    >
      {member.photo ? (
        <img
          src={member.photo}
          alt={member.name}
          className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500 shadow-md mx-auto"
        />
      ) : (
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-md mx-auto border-2 border-indigo-500"
          style={{ background: `linear-gradient(135deg, ${member.accent}, #6366F1)` }}
        >
          {initials(member.name)}
        </div>
      )}
      <h3 className="font-heading font-bold text-base text-slate-800 mt-3">{member.name}</h3>
      <p className="text-xs font-bold mt-0.5" style={{ color: member.accent }}>{t(member.roleKey)}</p>
      <p className="text-xs text-slate-500 font-body mt-2 leading-relaxed">{t(member.bioKey)}</p>
    </motion.div>
  );
}

export default function TeamSection() {
  const { t } = useLanguage();
  return (
    <div className="mt-8">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-rose-100">
          <Heart className="w-4 h-4 text-rose-500" />
        </div>
        <div>
          <h2 className="font-heading font-bold text-sm text-foreground">{t("team.title")}</h2>
          <p className="text-xs text-muted-foreground font-body">{t("team.subtitle")}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TEAM.map((m, i) => (
          <TeamCard key={m.name} member={m} index={i} t={t} />
        ))}
      </div>
    </div>
  );
}