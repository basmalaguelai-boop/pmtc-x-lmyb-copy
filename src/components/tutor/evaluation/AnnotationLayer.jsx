import { MARK_STYLES } from "@/components/tutor/evaluation/correctionMeta";

// Les repères du professeur, posés SUR la copie. Deux familles :
// - repère de marge (margin: true) : le numéro de l'exercice dans la marge, un
//   filet de la hauteur de l'exercice, et la correction écrite juste en dessous.
//   C'est ce qu'on utilise pour une copie manuscrite : on sait où commence et
//   finit un exercice, pas où se trouve un mot précis.
// - repère de passage : un trait sous la ligne visée (erreur / juste / à
//   compléter) et la note manuscrite à côté. Utilisé quand la zone est fiable.
export default function AnnotationLayer({ annotations = [] }) {
  return annotations.map((a, i) => {
    const s = MARK_STYLES[a.type] || MARK_STYLES.erreur;

    if (a.margin) {
      const noteTop = Math.min(93, a.y_pct + a.h_pct);
      return (
        <span key={i} className="pointer-events-none absolute inset-0">
          <span
            className="absolute rounded-l-[3px]"
            style={{
              left: "0.5%",
              top: `${a.y_pct}%`,
              height: `${a.h_pct}%`,
              width: 3,
              background: s.border,
              opacity: 0.6,
            }}
          />
          <span
            className="absolute flex items-center justify-center rounded-full font-body font-bold text-white"
            style={{
              left: "0.5%",
              top: `${a.y_pct}%`,
              width: "6%",
              aspectRatio: "1",
              background: s.border,
              fontSize: "clamp(8px, 1.1vw, 12px)",
              transform: "translateY(-50%)",
            }}
          >
            {a.numero}
          </span>
          {a.texte ? (
            <span
              className="absolute rounded bg-white/90 px-1 font-chalk leading-[1.15]"
              style={{
                left: "7%",
                top: `${noteTop}%`,
                maxWidth: "90%",
                color: s.label,
                fontSize: "clamp(10px, 1.4vw, 15px)",
                transform: "rotate(-1deg)",
              }}
            >
              {a.texte}
            </span>
          ) : null}
        </span>
      );
    }

    // La note manuscrite se place à droite du passage s'il reste de la place,
    // sinon juste en dessous, toujours à l'intérieur de la page.
    const placeRight = a.x_pct + a.w_pct <= 58;
    const left = placeRight ? Math.min(92, a.x_pct + a.w_pct + 1) : Math.max(1, a.x_pct);
    const noteStyle = {
      left: `${left}%`,
      top: `${placeRight ? Math.max(0, a.y_pct - 1) : Math.min(93, a.y_pct + a.h_pct + 0.5)}%`,
      maxWidth: placeRight ? `${Math.max(14, 99 - left)}%` : "58%",
      color: s.label,
      transform: "rotate(-1.5deg)",
    };

    return (
      <span key={i} className="pointer-events-none absolute inset-0">
        <span
          className="absolute rounded-[3px]"
          style={{
            left: `${a.x_pct}%`,
            top: `${a.y_pct}%`,
            width: `${a.w_pct}%`,
            height: `${a.h_pct}%`,
            background: s.wash,
            borderBottom: `2px ${s.dashed ? "dashed" : "solid"} ${s.border}`,
          }}
        />
        {a.type === "erreur" ? (
          <span
            className="absolute"
            style={{
              left: `${a.x_pct}%`,
              top: `calc(${a.y_pct}% + ${a.h_pct}% / 2)`,
              width: `${a.w_pct}%`,
              height: 1.5,
              background: s.border,
              opacity: 0.8,
              transform: "rotate(-1deg)",
            }}
          />
        ) : null}
        {a.texte ? (
          <span
            className="absolute rounded bg-white/85 px-1 font-chalk leading-[1.1]"
            style={{ ...noteStyle, fontSize: "clamp(11px, 1.6vw, 15px)" }}
          >
            {a.texte}
          </span>
        ) : null}
      </span>
    );
  });
}