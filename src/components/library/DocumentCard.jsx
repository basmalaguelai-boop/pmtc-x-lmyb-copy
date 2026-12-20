import { FileText, ExternalLink, Calendar } from "lucide-react";
import { useCurriculum } from "@/hooks/useCurriculum";
import moment from "moment";

export default function DocumentCard({ doc }) {
  const { SUBJECT_SOLID, LEVEL_COLORS } = useCurriculum();
  const subj = SUBJECT_SOLID[doc.subject] || {
    bg: "bg-gray-400", text: "text-gray-700", light: "bg-gray-50", border: "border-gray-200", emoji: "📄",
  };
  const lvl = LEVEL_COLORS[doc.level] || { dot: "bg-gray-300", label: "bg-gray-100 text-gray-600 border-gray-200" };

  return (
    <div className="group rounded-2xl bg-white border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col">

      {/* ── Top color band: subject square + level indicator ── */}
      <div className={`${subj.light} ${subj.border} border-b px-4 py-3 flex items-center justify-between gap-3`}>
        {/* Subject square */}
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl ${subj.bg} flex items-center justify-center text-lg shadow-sm shrink-0`}>
            {subj.emoji}
          </div>
          <span className={`text-xs font-bold ${subj.text} leading-tight`}>{doc.subject}</span>
        </div>

        {/* Level badge with colored dot */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${lvl.label}`}>
          <span className={`w-2 h-2 rounded-full ${lvl.dot} shrink-0`} />
          {doc.level}
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start gap-2 mb-2">
          <FileText className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <h3 className="font-heading font-semibold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
            {doc.title}
          </h3>
        </div>

        {doc.chapter && (
          <span className="inline-block self-start mb-2 px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 text-xs border border-gray-200">
            {doc.chapter}
          </span>
        )}

        {doc.description && (
          <p className="text-xs text-gray-500 line-clamp-2 flex-1">{doc.description}</p>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {moment(doc.created_date).format("DD/MM/YYYY")}
          </span>
          {doc.file_url && (
            <a
              href={doc.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Ouvrir <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}