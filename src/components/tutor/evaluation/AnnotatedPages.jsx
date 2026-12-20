import AnnotationLayer from "@/components/tutor/evaluation/AnnotationLayer";

// La copie corrigée, page par page : ce sont exactement les images lues par le
// tuteur (photo redimensionnée ou page de PDF convertie), avec les repères
// dessinés dessus. `pages` = [{ url, page }] où page est le numéro global de
// l'image envoyée au modèle.
export default function AnnotatedPages({ pages = [], annotations = [] }) {
  if (!pages.length) return null;
  return (
    <div className="space-y-2">
      {pages.map((p) => (
        <div
          key={p.page}
          className="relative w-full overflow-hidden rounded-2xl border-2 border-[#DCD6F7] bg-white"
        >
          <img src={p.url} alt={`Ma copie, page ${p.page}`} className="block h-auto w-full" />
          <AnnotationLayer annotations={annotations.filter((a) => (a.page || 1) === p.page)} />
        </div>
      ))}
    </div>
  );
}