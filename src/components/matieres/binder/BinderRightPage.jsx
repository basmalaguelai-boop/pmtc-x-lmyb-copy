import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, PenLine, BookMarked, ChevronRight, ArrowRight, X } from "lucide-react";
import { NOISE, PAPER, RULED } from "@/lib/binderTextures";
import { getUSSubjectChapters } from "@/lib/matieresData";
import { STUDIOS } from "@/lib/subjectStudios";
import { useLanguage } from "@/lib/LanguageContext";

// Page droite : papier ligné, chapitres en blocs épurés.
export default function BinderRightPage({ subject, tree, levelData, globalLevel, onItem, onOpenSubject, onOpenFrancaisSub, onClose }) {
  const { t } = useLanguage();

  const francaisOptions = [
    { view: "francais-litterature", Icon: BookOpen, label: t("page.matieres.litterature") },
    { view: "francais-langue", Icon: PenLine, label: t("page.matieres.langue") },
    { view: "francais-methodo", Icon: BookMarked, label: t("page.matieres.methodo") },
  ];

  return (
    <div className="flex-1 relative overflow-hidden rounded-[14px] sm:rounded-l-none"
      style={{ background: `${NOISE}, linear-gradient(to right, rgba(120,80,60,0.08), transparent 40px), ${RULED}, ${PAPER}` }}>
      <span className="absolute top-0 bottom-0 left-14 w-px bg-rose-200/70" />
      <button onClick={onClose} className="sm:hidden absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 text-slate-500">
        <X className="w-4 h-4" />
      </button>

      <div className="h-full overflow-y-auto merci-scroll pl-20 pr-8 pt-8 pb-8">
        <AnimatePresence mode="wait">
          <motion.div key={subject.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.25 }}>
            {subject.id === "francais" && (
              <div className="space-y-3">
                <h3 className="font-patrick text-2xl text-slate-700 mb-2">Choisis ta branche</h3>
                {francaisOptions.map((opt) => (
                  <button key={opt.view} onClick={() => onOpenFrancaisSub(opt.view)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/70 hover:bg-white transition text-left"
                    style={{ boxShadow: "0 1px 3px rgba(80,50,60,0.08)" }}>
                    <opt.Icon className="w-5 h-5" style={{ color: subject.color }} />
                    <span className="flex-1 font-patrick text-lg text-slate-700">{opt.label}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
              </div>
            )}

            {/* Option linguistique (Section Internationale) */}
            {subject.option && (
              <div className="pt-10 text-center">
                <p className="font-patrick text-lg text-slate-500 mb-4 px-4">{subject.description}</p>
                <button
                  onClick={() => onOpenSubject(subject)}
                  className="px-6 py-3 rounded-full font-patrick text-lg text-white"
                  style={{ background: subject.color, boxShadow: `0 6px 14px ${subject.color}40` }}
                >
                  Découvrir la Section Internationale →
                </button>
              </div>
            )}

            {/* Matière avec atelier (Sciences de l'ingénieur, Anglais — Literature) : les trois entrées */}
            {STUDIOS[subject.id] && (
              <div className="mb-6 space-y-1.5">
                <h3 className="font-patrick text-2xl text-slate-700 mb-2">Mon atelier</h3>
                {[
                  { id: "cours", label: "Cours", hint: "notions & sources" },
                  { id: "entrainer", label: "S'entraîner", hint: "atelier d'essai" },
                  { id: "methode", label: "Méthode", hint: "fiches & quiz" },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onOpenSubject(subject, s.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-white/70 hover:bg-white transition text-left"
                    style={{ boxShadow: "0 1px 3px rgba(80,50,60,0.08)" }}
                  >
                    <span className="font-patrick text-lg text-slate-700 flex-1">{s.label}</span>
                    <span className="font-body text-[10px] text-slate-400">{s.hint}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                ))}
                <button onClick={() => onOpenSubject(subject)} className="font-patrick text-lg flex items-center gap-1.5 hover:gap-2.5 transition-all" style={{ color: subject.color }}>
                  Ouvrir l'atelier <ArrowRight className="w-4 w-4" />
                </button>
              </div>
            )}

            {tree && levelData && (
              <div className="space-y-6">
                {levelData.subParts.map((sp, idx) => (
                  <div key={idx}>
                    <h4 className="font-patrick text-xl mb-1 inline-block px-1" style={{ color: sp.color || subject.color, backgroundImage: `linear-gradient(transparent 60%, ${(sp.color || subject.color)}30 60%)` }}>
                      {sp.name}
                    </h4>
                    <div>
                      {sp.items.map((item, i) => (
                        <button key={i} onClick={() => onItem(item)}
                          className="group w-full flex items-center gap-2 h-8 text-left font-patrick text-[17px] text-slate-600 hover:text-slate-900 transition">
                          <span className="text-slate-300 w-5 shrink-0">{i + 1}.</span>
                          <span className="flex-1 truncate">{item.label}</span>
                          <ChevronRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={() => onOpenSubject(subject)} className="font-patrick text-lg flex items-center gap-1.5 hover:gap-2.5 transition-all" style={{ color: subject.color }}>
                  Ouvrir tout le classeur <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {tree && !levelData && (
              <div className="pt-16 text-center">
                <p className="font-patrick text-lg text-slate-400 mb-4">
                  {globalLevel ? `Pas de chapitres pour ${globalLevel}.` : "Choisis ta classe sur la couverture."}
                </p>
                <button onClick={() => onOpenSubject(subject)} className="font-patrick text-lg" style={{ color: subject.color }}>Choisir mon niveau →</button>
              </div>
            )}

            {subject.usSubject && (
              <div className="space-y-3">
                <h3 className="font-patrick text-2xl text-slate-700 mb-2">{globalLevel || "Choisis ton niveau"}</h3>
                {getUSSubjectChapters(subject.usSubject, globalLevel).map((chapter, i) => (
                  <button key={chapter} onClick={() => onItem({ label: chapter })}
                    className="group w-full flex items-center gap-2 h-8 text-left font-patrick text-[17px] text-slate-600 hover:text-slate-900 transition">
                    <span className="text-slate-300 w-5 shrink-0">{i + 1}.</span>
                    <span className="flex-1 truncate">{chapter}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 transition" />
                  </button>
                ))}
                <button onClick={() => onOpenSubject(subject)} className="font-patrick text-lg flex items-center gap-1.5 hover:gap-2.5 transition-all" style={{ color: subject.color }}>
                  Ouvrir tout le classeur <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {subject.placeholder && (
              <p className="pt-16 text-center font-patrick text-lg text-slate-400">{t("page.matieres.sectionPrep")}</p>
            )}

            {!tree && !subject.placeholder && subject.redirect && (
              <div className="pt-16 text-center">
                <button onClick={() => onOpenSubject(subject)} className="px-6 py-3 rounded-full font-patrick text-lg text-white" style={{ background: subject.color, boxShadow: `0 6px 14px ${subject.color}40` }}>
                  Ouvrir {subject.name} →
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}