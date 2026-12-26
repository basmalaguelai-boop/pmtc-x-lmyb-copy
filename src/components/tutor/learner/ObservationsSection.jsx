import { Eye } from "lucide-react";

const STATE = {
  // Volontairement doux : « à retravailler » décrit une étape, pas un échec.
  a_travailler: { label: "à retravailler", color: "#5B4B8A", bg: "#EFEAFB" },
  en_cours: { label: "en cours", color: "#A6741A", bg: "#FEF4E0" },
  reussi_seul: { label: "réussi seul", color: "#1E7A5A", bg: "#E6F7F0" },
  confirme: { label: "confirmé", color: "#1E7A5A", bg: "#E6F7F0" },
  non_evalue: { label: "pas encore évalué", color: "#6B6480", bg: "#F4F1F8" },
};

const ERROR_LABEL = {
  calcul: "calcul",
  notion: "confusion de notions",
  incomplet: "réponse incomplète",
  methode: "méthode",
  consigne: "consigne",
};

// Ce que le tuteur a réellement constaté : chaque ligne s'appuie sur une
// tentative enregistrée. Aucune note, aucun pourcentage inventé.
export default function ObservationsSection({ history }) {
  const skills = Array.isArray(history?.skills) ? history.skills : [];
  const help = history?.help_profile || {};
  const errors = history?.error_profile || {};

  return (
    <section>
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-body font-extrabold uppercase tracking-wider text-[#8A83A0]">
        <Eye className="w-3.5 h-3.5" /> Ce que j'ai observé
      </p>

      {skills.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#E3D9EE] bg-[#FCFAFE] px-3 py-4 text-[11.5px] leading-relaxed text-[#6B6480] font-body">
          Rien d'enregistré pour l'instant. Ces observations apparaissent dès que tu réponds à des questions : le tuteur
          retient ce qui est réussi seul, l'aide qui a servi et le type d'erreur rencontré.
        </p>
      ) : (
        <div className="space-y-1.5">
          {skills.slice(0, 8).map((s) => {
            const meta = STATE[s.state] || STATE.non_evalue;
            return (
              <div key={s.skill} className="rounded-xl border border-[#EDE4F3] bg-white px-3 py-2">
                <div className="flex items-start gap-2">
                  <p className="flex-1 font-body text-[12px] font-semibold leading-snug text-[#2A1F45]">{s.skill}</p>
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-body font-extrabold"
                    style={{ color: meta.color, background: meta.bg }}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-[#8A8194] font-body">
                  {[
                    s.dominant_error ? `erreur fréquente : ${ERROR_LABEL[s.dominant_error] || s.dominant_error}` : null,
                    s.autonomous_success_count > 0 ? `${s.autonomous_success_count} réussite(s) sans aide` : null,
                    s.due ? "à revoir" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Tentative enregistrée"}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {Number(help.attempts) > 0 && (
        <p className="mt-2 text-[10.5px] leading-relaxed text-[#6B6480] font-body">
          {help.attempts} réponse{help.attempts > 1 ? "s" : ""} évaluée{help.attempts > 1 ? "s" : ""} · aide moyenne{" "}
          {help.average_help_level || 0}/3 · {help.autonomous_successes || 0} réussite
          {(help.autonomous_successes || 0) > 1 ? "s" : ""} sans aide
          {errors.dominant_error ? ` · erreur la plus fréquente : ${ERROR_LABEL[errors.dominant_error] || errors.dominant_error}` : ""}
        </p>
      )}
    </section>
  );
}