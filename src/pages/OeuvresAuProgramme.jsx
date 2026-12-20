import { motion } from "framer-motion";
import { BookMarked } from "lucide-react";
import FrenchBookshelf from "@/components/oeuvres/FrenchBookshelf";
import OeuvreTutorLauncher from "@/components/oeuvres/tutor/OeuvreTutorLauncher";
import { useLanguage } from "@/lib/LanguageContext";

export default function OeuvresAuProgramme() {
  const { t } = useLanguage();
  return (
    <div
      className="min-h-screen p-5 lg:p-8"
      style={{
        background: `
          repeating-linear-gradient(92deg, rgba(139,90,43,0.06) 0px, rgba(139,90,43,0.06) 3px, transparent 3px, transparent 9px),
          linear-gradient(135deg, #C59A6D 0%, #B8895A 50%, #A67B4A 100%)
        `,
      }}
    >
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center gap-4">
        <div
          className="flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white/40"
          style={{ background: "linear-gradient(135deg, #8E6E4A, #6B4F3A)" }}
        >
          <BookMarked className="w-7 h-7 text-amber-100" />
        </div>
        <div>
          <h1 className="font-heading text-2xl lg:text-3xl font-bold text-white" style={{ textShadow: "0 2px 4px rgba(0,0,0,0.3)" }}>
            {t("page.oeuvres.title")}
          </h1>
          <p className="text-amber-100/80 mt-0.5 text-sm font-body">
            {t("page.oeuvres.subtitle")}
          </p>
        </div>
      </motion.div>

      <FrenchBookshelf />

      <OeuvreTutorLauncher />
    </div>
  );
}