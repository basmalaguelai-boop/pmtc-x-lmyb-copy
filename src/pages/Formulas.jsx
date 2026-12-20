import { useState, useMemo } from "react";
import { AnimatePresence } from "framer-motion";
import { Layers } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { FORMULA_CARDS, themesForSubject, matchesSearch } from "@/lib/formulaCards";
import FormulaFilterBar from "@/components/formulas/cards/FormulaFilterBar";
import FormulaIndexCard from "@/components/formulas/cards/FormulaIndexCard";
import FormulaDetailModal from "@/components/formulas/FormulaDetailModal";

// Répertoire de formules — boîte à fiches pastel, filtre par matière/chapitre,
// recherche et mode auto-évaluation (équations masquées).
export default function Formulas() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [theme, setTheme] = useState(null);
  const [selfTest, setSelfTest] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);

  const themes = useMemo(() => themesForSubject(FORMULA_CARDS, subject), [subject]);

  const cards = useMemo(
    () =>
      FORMULA_CARDS.filter(
        (c) =>
          (subject === "all" || c.theme.subject === subject) &&
          (!theme || c.theme.id === theme) &&
          matchesSearch(c, query)
      ),
    [subject, theme, query]
  );

  return (
    <div className="p-4 lg:p-8 min-h-full bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-200 to-amber-200 flex items-center justify-center shadow-sm">
            <Layers className="w-6 h-6 text-foreground/70" />
          </div>
          <div>
            <h1 className="font-heading text-2xl lg:text-3xl font-bold text-foreground">{t("page.formulas.title")}</h1>
            <p className="text-sm text-muted-foreground font-body">Ta boîte à fiches — clique une carte pour la retourner.</p>
          </div>
        </div>

        <FormulaFilterBar
          query={query}
          onQuery={setQuery}
          subject={subject}
          onSubject={setSubject}
          theme={theme}
          onTheme={setTheme}
          themes={themes}
          selfTest={selfTest}
          onSelfTest={setSelfTest}
          resultCount={cards.length}
        />

        {cards.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-4xl mb-2">🗂️</p>
            <p className="font-heading font-semibold text-foreground">Aucune fiche ne correspond</p>
            <p className="text-sm text-muted-foreground font-body mt-1">Essaie un autre mot-clé ou change de chapitre.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {cards.map((card) => (
              <FormulaIndexCard
                key={card.id}
                card={card}
                selfTest={selfTest}
                onOpenDetail={setSelectedFormula}
              />
            ))}
          </div>
        )}

        <AnimatePresence>
          {selectedFormula && (
            <FormulaDetailModal formula={selectedFormula} onClose={() => setSelectedFormula(null)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}