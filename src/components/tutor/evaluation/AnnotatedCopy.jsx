import AnnotationLayer from "@/components/tutor/evaluation/AnnotationLayer";

// Copie photographiée annotée : les repères renvoyés par la correction sont
// dessinés sur la photo (erreur barrée en rouge, juste en vert, à compléter en
// orange pointillé).
export default function AnnotatedCopy({ previewUrl, annotations = [] }) {
  if (!previewUrl) return null;
  const onPage = annotations.filter((a) => (a.page || 1) === 1);
  return (
    <div className="relative w-full rounded-2xl overflow-hidden border-2 border-[#DCD6F7] bg-white">
      <img src={previewUrl} alt="Copie corrigée" className="block w-full h-auto" />
      <AnnotationLayer annotations={onPage} />
    </div>
  );
}