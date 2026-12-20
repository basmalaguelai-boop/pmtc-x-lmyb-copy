// Settings page — profile editing, language (with instant i18n), account, avatar.

import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Languages, LogOut, Palette, Mail, ChevronRight, Check, ShoppingBag, Sparkles, HelpCircle, GraduationCap, ArrowLeftRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useStudentProfile } from "@/hooks/useStudentProfile";
import { base44 } from "@/api/base44Client";
import { toFrenchLevel, toAmericanLevel } from "@/lib/schoolSystems";
import { useLanguage } from "@/lib/LanguageContext";
import { LANGUAGES } from "@/lib/translations";
import OnboardingModal from "@/components/onboarding/OnboardingModal";
import OnboardingExpress from "@/components/onboarding/OnboardingExpress";
import TeamSection from "@/components/settings/TeamSection";
import SchoolProfileCard from "@/components/settings/SchoolProfileCard";

function Section({ title, icon: Icon, color, children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-card shadow-lg border border-border p-5 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: color + "20" }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <h2 className="font-heading font-bold text-sm text-foreground">{title}</h2>
      </div>
      {children}
    </motion.div>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const { profile, refetch, updateProfileCache } = useStudentProfile();
  const { lang, setLang, scope, setScope, t } = useLanguage();
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showOnboardingPreview, setShowOnboardingPreview] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [switchingSave, setSwitchingSave] = useState(false);
  const navigate = useNavigate();
  // Le système scolaire vient du profil et ne dépend pas de la langue de l'interface.
  const isAmerican = profile?.school_system === "american";

  // Bascule de système : le niveau est converti (6ème ↔ Grade 6) pour rester valide.
  async function changeSystem(system) {
    if (!profile?.id || system === profile.school_system) { setSwitching(false); return; }
    const level = system === "american" ? toAmericanLevel(profile.level) : toFrenchLevel(profile.level);
    setSwitchingSave(true);
    await base44.entities.StudentProfile.update(profile.id, { school_system: system, level });
    updateProfileCache({ school_system: system, level });
    setSwitchingSave(false);
    setSwitching(false);
  }

  return (
    <div className="min-h-full p-6 lg:p-10 bg-background">
      <div className="max-w-2xl mx-auto">
        <Link to="/" className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold mb-6 bg-card border border-border text-foreground transition hover:scale-105">
          <ArrowLeft className="w-4 h-4" /> {t("common.home") || t("nav.home")}
        </Link>

        <h1 className="font-heading text-2xl font-bold mb-1 text-foreground">{t("settings.title")}</h1>
        <p className="text-sm text-muted-foreground font-body mb-8">{t("settings.subtitle")}</p>

        {/* Profile */}
        <Section title={t("settings.profile")} icon={User} color="#7C3AED">
          {profile && (
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold" style={{ background: "linear-gradient(135deg, #7C3AED, #6D28D9)" }}>
                {profile.first_name?.[0]?.toUpperCase() || "?"}
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-foreground">{profile.first_name} {profile.last_name}</p>
                <p className="text-xs text-muted-foreground font-body">{profile.level} · {profile.learning_style || "—"}</p>
              </div>
            </div>
          )}
          <button onClick={() => setShowEditProfile(true)} className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-violet-50 border-2 border-violet-100 text-sm font-bold text-violet-600 hover:bg-violet-100 transition">
            {t("settings.editProfile")} <ChevronRight className="w-4 h-4" />
          </button>
        </Section>

        {/* School system — locked at signup, independent from the interface language */}
        <Section title={lang === "en" ? "School system" : "Système scolaire"} icon={GraduationCap} color="#8B5CF6">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-violet-50 border-2 border-violet-100 mb-3">
            <span className="text-2xl">{isAmerican ? "🇺🇸" : "🇫🇷"}</span>
            <div className="flex-1 min-w-0">
              <p className="font-heading font-bold text-sm text-foreground">{isAmerican ? "American system" : "Système français"}</p>
              {profile?.level && <p className="text-xs text-muted-foreground font-body">{profile.level}</p>}
            </div>
            <button
              onClick={() => setSwitching((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-violet-300 text-[11px] font-bold text-violet-600 shrink-0 hover:bg-violet-100 transition"
            >
              <ArrowLeftRight className="w-3 h-3" /> {lang === "en" ? "Change" : "Changer"}
            </button>
          </div>

          {switching && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              {[
                { id: "french", flag: "🇫🇷", label: lang === "en" ? "French system" : "Système français", sub: "6ème → Terminale" },
                { id: "american", flag: "🇺🇸", label: lang === "en" ? "American system" : "Système américain", sub: "Grade 6 → Grade 12" },
              ].map((s) => {
                const active = profile?.school_system === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => changeSystem(s.id)}
                    disabled={switchingSave || active}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl border-2 text-left transition disabled:opacity-60 ${active ? "bg-violet-500 border-violet-600 text-white" : "bg-card border-border text-foreground hover:border-violet-300"}`}
                  >
                    <span className="text-lg">{s.flag}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold truncate">{s.label}</span>
                      <span className={`block text-[10px] font-body ${active ? "text-white/80" : "text-muted-foreground"}`}>{s.sub}</span>
                    </span>
                    {active && <Check className="w-3.5 h-3.5 ml-auto shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-[11px] text-muted-foreground font-body">
            {lang === "en"
              ? "Switching converts your level (6ème ↔ Grade 6). Levels, subjects and curriculum follow the new system, whatever the interface language."
              : "Changer de système convertit ton niveau (6ème ↔ Grade 6). Les niveaux, matières et programmes suivent ensuite le nouveau système, quelle que soit la langue de l'interface."}
          </p>
        </Section>

        {/* Scolarité — classe, année, voie, spécialités et options du tuteur */}
        {profile && <SchoolProfileCard profile={profile} onSaved={updateProfileCache} />}

        {/* Language — instant i18n via context */}
        <Section title={t("settings.language")} icon={Languages} color="#3B82F6">
          <p className="text-xs text-muted-foreground font-body mb-3">{t("settings.languageHint")}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LANGUAGES.map(l => (
              <button key={l.code} onClick={() => setLang(l.code)}
                className={`flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl text-sm font-bold border-2 transition ${lang === l.code ? "bg-blue-500 text-white border-blue-600" : "bg-card text-foreground border-border hover:border-blue-300"}`}>
                <span>{l.emoji}</span> {l.name}
                {lang === l.code && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>

          {/* Périmètre de traduction — apparaît après le choix de la langue */}
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-bold text-foreground mb-2">🌐 Périmètre de traduction</p>
            <p className="text-[11px] text-muted-foreground font-body mb-3">Choisis ce qui doit être traduit dans la langue sélectionnée.</p>
            <div className="space-y-2">
              <button
                onClick={() => setScope("interface")}
                className={`w-full flex items-start gap-3 px-4 py-3 rounded-2xl text-left border-2 transition ${scope === "interface" ? "bg-blue-50 border-blue-400" : "bg-card border-border hover:border-blue-300"}`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${scope === "interface" ? "border-blue-500 bg-blue-500" : "border-slate-300"}`}>
                  {scope === "interface" && <Check className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">Traduire uniquement l'interface</p>
                  <p className="text-[11px] text-muted-foreground font-body mt-0.5">Seuls les menus et boutons changent de langue. Les fiches et explications du tuteur IA restent en français.</p>
                </div>
              </button>
              <button
                onClick={() => setScope("all")}
                className={`w-full flex items-start gap-3 px-4 py-3 rounded-2xl text-left border-2 transition ${scope === "all" ? "bg-violet-50 border-violet-400" : "bg-card border-border hover:border-violet-300"}`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${scope === "all" ? "border-violet-500 bg-violet-500" : "border-slate-300"}`}>
                  {scope === "all" && <Check className="w-3 h-3 text-white" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">Traduire tout</p>
                  <p className="text-[11px] text-muted-foreground font-body mt-0.5">Interface + fiches de la Bibliothèque + explications du tuteur IA, le tout dans la langue choisie.</p>
                </div>
              </button>
            </div>
          </div>
        </Section>

        {/* Avatar & Room */}
        <Section title={t("settings.avatarRoom")} icon={Palette} color="#EC4899">
          <p className="text-xs text-muted-foreground font-body mb-3">{t("settings.avatarDesc")}</p>
          <div className="flex gap-2">
            <Link to="/mon-cerveau" className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-pink-50 border-2 border-pink-100 text-sm font-bold text-pink-600 hover:bg-pink-100 transition">
              {t("settings.myRoom")}
            </Link>
            <Link to="/boutique" className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 border-2 border-amber-100 text-sm font-bold text-amber-600 hover:bg-amber-100 transition">
              <ShoppingBag className="w-3.5 h-3.5" /> {t("settings.shop")}
            </Link>
          </div>
        </Section>

        {/* Account */}
        <Section title={t("settings.account")} icon={Mail} color="#10B981">
          {user?.email && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs font-body text-emerald-700 mb-3">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </div>
          )}
          <p className="text-xs text-muted-foreground font-body mb-3">{t("settings.accountHint")}</p>
          <button onClick={() => logout(true)} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 border-2 border-rose-100 text-sm font-bold text-rose-600 hover:bg-rose-100 transition">
            <LogOut className="w-4 h-4" /> {t("settings.changeAccount")}
          </button>
        </Section>

        {/* À Propos de l'Équipe */}
        <TeamSection />
      </div>

      {/* Help & Tutorial */}
      <Section title={t("settings.helpTitle")} icon={HelpCircle} color="#F59E0B">
        <p className="text-xs text-muted-foreground font-body mb-3">{t("settings.helpDesc")}</p>
        <button onClick={() => { sessionStorage.setItem("trigger_tour", "1"); navigate("/"); }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 border-2 border-amber-100 text-sm font-bold text-amber-600 hover:bg-amber-100 transition">
          <HelpCircle className="w-4 h-4" /> {t("settings.helpButton")}
        </button>
      </Section>

      {/* Preview Onboarding Express */}
      <Section title={t("settings.onboardingTitle")} icon={Sparkles} color="#F59E0B">
        <p className="text-xs text-muted-foreground font-body mb-3">{t("settings.onboardingDesc")}</p>
        <button onClick={() => setShowOnboardingPreview(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 border-2 border-amber-100 text-sm font-bold text-amber-600 hover:bg-amber-100 transition">
          <Sparkles className="w-4 h-4" /> {t("settings.onboardingButton")}
        </button>
      </Section>

      {showEditProfile && <OnboardingModal existingProfile={profile} onComplete={() => { setShowEditProfile(false); refetch(); }} />}
      {showOnboardingPreview && <OnboardingExpress onComplete={() => setShowOnboardingPreview(false)} />}
    </div>
  );
}